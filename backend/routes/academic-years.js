const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
  next();
};

// GET /api/academic-years
router.get('/', auth, async (req, res) => {
  try {
    const years = await prisma.academicYear.findMany({
      include: { terms: { orderBy: { termNumber: 'asc' } } },
      orderBy: { year: 'desc' },
    });
    res.json(years);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/academic-years
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { year, name, isActive } = req.body;
    if (isActive) await prisma.academicYear.updateMany({ data: { isActive: false } });
    const created = await prisma.academicYear.create({ data: { year: parseInt(year), name, isActive: isActive || false } });
    res.status(201).json(created);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'ปีการศึกษานี้มีอยู่แล้ว' });
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/academic-years/:id
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { year, name, isActive } = req.body;
    if (isActive) await prisma.academicYear.updateMany({ where: { NOT: { id } }, data: { isActive: false } });
    const updated = await prisma.academicYear.update({ where: { id }, data: { year: parseInt(year), name, isActive } });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/academic-years/:id
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await prisma.academicYear.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/academic-years/:id/terms
router.post('/:id/terms', auth, adminOnly, async (req, res) => {
  try {
    const academicYearId = parseInt(req.params.id);
    const { termNumber, startDate, endDate } = req.body;
    const term = await prisma.term.create({
      data: { academicYearId, termNumber: parseInt(termNumber), startDate: new Date(startDate), endDate: new Date(endDate) },
    });
    res.status(201).json(term);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'ภาคเรียนนี้มีอยู่แล้ว' });
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/academic-years/terms/:termId
router.put('/terms/:termId', auth, adminOnly, async (req, res) => {
  try {
    const id = parseInt(req.params.termId);
    const { startDate, endDate } = req.body;
    const term = await prisma.term.update({
      where: { id },
      data: { startDate: new Date(startDate), endDate: new Date(endDate) },
    });
    res.json(term);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/academic-years/terms/:termId
router.delete('/terms/:termId', auth, adminOnly, async (req, res) => {
  try {
    await prisma.term.delete({ where: { id: parseInt(req.params.termId) } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
