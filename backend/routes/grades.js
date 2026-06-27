const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const adminOrTeacher = (req, res, next) => {
  if (!['ADMIN', 'TEACHER'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  next();
};

function calcGrade(total) {
  if (total === null || total === undefined) return null;
  if (total >= 80) return 'A';
  if (total >= 75) return 'B+';
  if (total >= 70) return 'B';
  if (total >= 65) return 'C+';
  if (total >= 60) return 'C';
  if (total >= 55) return 'D+';
  if (total >= 50) return 'D';
  return 'F';
}

function calcTotal(activity, midterm, final) {
  if (activity == null && midterm == null && final == null) return null;
  const a = parseFloat(activity || 0);
  const m = parseFloat(midterm || 0);
  const f = parseFloat(final || 0);
  // weight: activity 20%, midterm 40%, final 40%
  return Math.round((a * 0.2 + m * 0.4 + f * 0.4) * 100) / 100;
}

// GET /api/grades?teacherSubjectId=X
router.get('/', auth, async (req, res) => {
  try {
    const { teacherSubjectId } = req.query;
    if (!teacherSubjectId) return res.status(400).json({ error: 'ต้องระบุ teacherSubjectId' });

    const enrollments = await prisma.enrollment.findMany({
      where: { teacherSubjectId: parseInt(teacherSubjectId) },
      include: {
        student: { select: { id: true, firstName: true, lastName: true, studentCode: true } },
        grade: true,
      },
      orderBy: { student: { firstName: 'asc' } },
    });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/grades/student/:studentId — เกรดของนักเรียน
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    if (req.user.role === 'STUDENT' && req.user.id !== studentId) return res.status(403).json({ error: 'Forbidden' });
    if (req.user.role === 'PARENT') {
      const link = await prisma.parentStudent.findFirst({ where: { parentId: req.user.id, studentId } });
      if (!link) return res.status(403).json({ error: 'Forbidden' });
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { studentId },
      include: {
        grade: true,
        teacherSubject: {
          include: {
            subject: { select: { name: true, code: true, credits: true } },
            term: { include: { academicYear: { select: { year: true, name: true } } } },
          },
        },
      },
    });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/grades/batch — บันทึกคะแนนทั้งห้อง (upsert)
router.post('/batch', auth, adminOrTeacher, async (req, res) => {
  try {
    const { records } = req.body;
    // records: [{ enrollmentId, activityScore, midtermScore, finalScore }]
    const ops = records.map(r => {
      const total = calcTotal(r.activityScore, r.midtermScore, r.finalScore);
      const grade = calcGrade(total);
      return prisma.grade.upsert({
        where: { enrollmentId: r.enrollmentId },
        update: { activityScore: r.activityScore, midtermScore: r.midtermScore, finalScore: r.finalScore, totalScore: total, grade, updatedById: req.user.id },
        create: { enrollmentId: r.enrollmentId, activityScore: r.activityScore, midtermScore: r.midtermScore, finalScore: r.finalScore, totalScore: total, grade, updatedById: req.user.id },
      });
    });
    const results = await prisma.$transaction(ops);
    res.json({ saved: results.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
