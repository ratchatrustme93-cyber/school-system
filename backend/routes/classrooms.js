const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
  next();
};

// GET /api/classrooms
router.get('/', auth, async (req, res) => {
  try {
    const classrooms = await prisma.classroom.findMany({
      include: {
        homeroomTeacher: { select: { id: true, firstName: true, lastName: true } },
        students: {
          include: {
            student: { select: { id: true, firstName: true, lastName: true, studentCode: true } },
            academicYear: { select: { id: true, year: true, name: true } },
          },
        },
      },
      orderBy: { name: 'asc' },
    });
    res.json(classrooms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/classrooms
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { name, level, room } = req.body;
    const classroom = await prisma.classroom.create({ data: { name, level, room } });
    res.status(201).json(classroom);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'ห้องเรียนนี้มีอยู่แล้ว' });
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/classrooms/:id
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const { name, level, room, homeroomTeacherId } = req.body;
    const classroom = await prisma.classroom.update({
      where: { id: parseInt(req.params.id) },
      data: {
        name, level, room,
        homeroomTeacherId: homeroomTeacherId ? parseInt(homeroomTeacherId) : null,
      },
      include: { homeroomTeacher: { select: { id: true, firstName: true, lastName: true } } },
    });
    res.json(classroom);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/classrooms/:id
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await prisma.classroom.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/classrooms/:id/students — กำหนดนักเรียนประจำห้อง
router.post('/:id/students', auth, adminOnly, async (req, res) => {
  try {
    const classroomId = parseInt(req.params.id);
    const { studentId, academicYearId } = req.body;
    const link = await prisma.studentClassroom.create({ data: { studentId, classroomId, academicYearId } });
    res.status(201).json(link);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'นักเรียนอยู่ห้องอื่นแล้วในปีการศึกษานี้' });
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/classrooms/students/:linkId — ยกเลิกนักเรียนออกจากห้อง
router.delete('/students/:linkId', auth, adminOnly, async (req, res) => {
  try {
    await prisma.studentClassroom.delete({ where: { id: parseInt(req.params.linkId) } });
    res.json({ message: 'Removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
