const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
  next();
};

// GET /api/subjects
router.get('/', auth, async (req, res) => {
  try {
    const subjects = await prisma.subject.findMany({
      include: {
        teacherSubjects: {
          include: {
            teacher: { select: { id: true, firstName: true, lastName: true } },
            classroom: { select: { id: true, name: true } },
            term: { include: { academicYear: { select: { year: true, name: true } } } },
          },
        },
      },
      orderBy: { code: 'asc' },
    });
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/subjects
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { code, name, credits, level } = req.body;
    const subject = await prisma.subject.create({ data: { code, name, credits: parseFloat(credits), level } });
    res.status(201).json(subject);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'รหัสวิชานี้มีอยู่แล้ว' });
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/subjects/:id
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const { code, name, credits, level } = req.body;
    const subject = await prisma.subject.update({
      where: { id: parseInt(req.params.id) },
      data: { code, name, credits: parseFloat(credits), level },
    });
    res.json(subject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/subjects/:id
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await prisma.subject.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/subjects/:id/assign — กำหนดครูประจำวิชา
router.post('/:id/assign', auth, adminOnly, async (req, res) => {
  try {
    const subjectId = parseInt(req.params.id);
    const { teacherId, classroomId, termId } = req.body;
    const assignment = await prisma.teacherSubject.create({
      data: { subjectId, teacherId, classroomId, termId },
      include: {
        teacher: { select: { id: true, firstName: true, lastName: true } },
        classroom: { select: { id: true, name: true } },
        term: { include: { academicYear: { select: { year: true } } } },
      },
    });
    res.status(201).json(assignment);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'กำหนดครูนี้ไว้แล้ว' });
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/subjects/assign/:assignId — ยกเลิกการกำหนดครู
router.delete('/assign/:assignId', auth, adminOnly, async (req, res) => {
  try {
    await prisma.teacherSubject.delete({ where: { id: parseInt(req.params.assignId) } });
    res.json({ message: 'Removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
