const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const adminOrTeacher = (req, res, next) => {
  if (!['ADMIN', 'TEACHER'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  next();
};

const tsInclude = {
  subject: { select: { id: true, name: true, code: true } },
  teacher: { select: { id: true, firstName: true, lastName: true } },
  classroom: { select: { id: true, name: true } },
  term: { include: { academicYear: { select: { year: true, name: true } } } },
};

// GET /api/schedules?termId=X  (admin=all, teacher=own, student=own via enrollment)
router.get('/', auth, async (req, res) => {
  try {
    const { termId } = req.query;
    let where = termId ? { teacherSubject: { termId: parseInt(termId) } } : {};

    if (req.user.role === 'TEACHER') {
      where = { ...where, teacherSubject: { ...where.teacherSubject, teacherId: req.user.id } };
    } else if (req.user.role === 'STUDENT') {
      const enrollments = await prisma.enrollment.findMany({
        where: { studentId: req.user.id },
        select: { teacherSubjectId: true },
      });
      const ids = enrollments.map(e => e.teacherSubjectId);
      where = { ...where, teacherSubjectId: { in: ids } };
    }

    const schedules = await prisma.schedule.findMany({
      where,
      include: { teacherSubject: { include: tsInclude } },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/schedules
router.post('/', auth, adminOrTeacher, async (req, res) => {
  try {
    const { teacherSubjectId, dayOfWeek, startTime, endTime } = req.body;
    const schedule = await prisma.schedule.create({
      data: { teacherSubjectId, dayOfWeek, startTime, endTime },
      include: { teacherSubject: { include: tsInclude } },
    });
    res.status(201).json(schedule);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'ช่วงเวลานี้ซ้ำกัน' });
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/schedules/:id
router.delete('/:id', auth, adminOrTeacher, async (req, res) => {
  try {
    await prisma.schedule.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
