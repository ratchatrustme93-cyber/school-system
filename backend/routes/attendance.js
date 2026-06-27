const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const adminOrTeacher = (req, res, next) => {
  if (!['ADMIN', 'TEACHER'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  next();
};

// GET /api/attendance?teacherSubjectId=X&date=YYYY-MM-DD
router.get('/', auth, async (req, res) => {
  try {
    const { teacherSubjectId, date } = req.query;
    if (!teacherSubjectId || !date) return res.status(400).json({ error: 'ต้องระบุ teacherSubjectId และ date' });

    const dateObj = new Date(date);
    const enrollments = await prisma.enrollment.findMany({
      where: { teacherSubjectId: parseInt(teacherSubjectId) },
      include: {
        student: { select: { id: true, firstName: true, lastName: true, studentCode: true } },
        attendances: { where: { date: dateObj } },
      },
      orderBy: { student: { firstName: 'asc' } },
    });

    const result = enrollments.map(e => ({
      enrollmentId: e.id,
      student: e.student,
      attendance: e.attendances[0] || null,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/attendance/student/:studentId — ประวัติการเข้าเรียนของนักเรียน
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    if (req.user.role === 'STUDENT' && req.user.id !== studentId) return res.status(403).json({ error: 'Forbidden' });

    const attendances = await prisma.attendance.findMany({
      where: { enrollment: { studentId } },
      include: {
        enrollment: {
          include: {
            teacherSubject: {
              include: {
                subject: { select: { name: true, code: true } },
                term: { include: { academicYear: { select: { year: true } } } },
              },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
    });
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/attendance/summary?teacherSubjectId=X — สรุปการเข้าเรียนทุกคนในวิชา
router.get('/summary', auth, async (req, res) => {
  try {
    const { teacherSubjectId } = req.query;
    if (!teacherSubjectId) return res.status(400).json({ error: 'ต้องระบุ teacherSubjectId' });

    const enrollments = await prisma.enrollment.findMany({
      where: { teacherSubjectId: parseInt(teacherSubjectId) },
      include: {
        student: { select: { id: true, firstName: true, lastName: true, studentCode: true } },
        attendances: true,
      },
    });

    const summary = enrollments.map(e => {
      const total = e.attendances.length;
      const counts = { PRESENT: 0, ABSENT: 0, LEAVE: 0, LATE: 0 };
      e.attendances.forEach(a => counts[a.status]++);
      return { enrollmentId: e.id, student: e.student, total, ...counts };
    });
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/attendance/batch — บันทึกการเข้าเรียนทั้งห้อง (upsert)
router.post('/batch', auth, adminOrTeacher, async (req, res) => {
  try {
    const { records } = req.body;
    // records: [{ enrollmentId, date, status, note }]
    const ops = records.map(r =>
      prisma.attendance.upsert({
        where: { enrollmentId_date: { enrollmentId: r.enrollmentId, date: new Date(r.date) } },
        update: { status: r.status, note: r.note || null, recordedById: req.user.id },
        create: { enrollmentId: r.enrollmentId, date: new Date(r.date), status: r.status, note: r.note || null, recordedById: req.user.id },
      })
    );
    const results = await prisma.$transaction(ops);
    res.json({ saved: results.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
