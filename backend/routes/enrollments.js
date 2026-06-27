const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
  next();
};

const enrollInclude = {
  student: { select: { id: true, firstName: true, lastName: true, studentCode: true } },
  teacherSubject: {
    include: {
      subject: { select: { id: true, name: true, code: true } },
      teacher: { select: { id: true, firstName: true, lastName: true } },
      classroom: { select: { id: true, name: true } },
      term: { include: { academicYear: { select: { year: true, name: true } } } },
    },
  },
};

// GET /api/enrollments?teacherSubjectId=X  or ?studentId=X
router.get('/', auth, async (req, res) => {
  try {
    const { teacherSubjectId, studentId } = req.query;
    let where = {};
    if (teacherSubjectId) where.teacherSubjectId = parseInt(teacherSubjectId);
    if (studentId) where.studentId = parseInt(studentId);
    // Student can only see own enrollments
    if (req.user.role === 'STUDENT') where.studentId = req.user.id;

    const enrollments = await prisma.enrollment.findMany({
      where,
      include: enrollInclude,
      orderBy: { enrolledAt: 'desc' },
    });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/enrollments — ลงทะเบียนเดี่ยว
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { studentId, teacherSubjectId } = req.body;
    const enrollment = await prisma.enrollment.create({
      data: { studentId, teacherSubjectId },
      include: enrollInclude,
    });
    res.status(201).json(enrollment);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'ลงทะเบียนแล้ว' });
    res.status(500).json({ error: err.message });
  }
});

// POST /api/enrollments/batch — ลงทะเบียนหลายคนพร้อมกัน
router.post('/batch', auth, adminOnly, async (req, res) => {
  try {
    const { teacherSubjectId, studentIds } = req.body; // studentIds: number[]
    const data = studentIds.map(studentId => ({ studentId, teacherSubjectId }));
    const result = await prisma.enrollment.createMany({ data, skipDuplicates: true });
    res.status(201).json({ created: result.count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/enrollments/:id
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await prisma.enrollment.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
