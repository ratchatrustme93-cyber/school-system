const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
  next();
};

// GET /api/announcements
router.get('/', auth, async (req, res) => {
  try {
    const announcements = await prisma.announcement.findMany({
      include: { author: { select: { firstName: true, lastName: true } } },
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/announcements
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { title, content, isPinned } = req.body;
    const ann = await prisma.announcement.create({
      data: { title, content, isPinned: isPinned || false, authorId: req.user.id },
      include: { author: { select: { firstName: true, lastName: true } } },
    });
    res.status(201).json(ann);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/announcements/:id
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const { title, content, isPinned } = req.body;
    const ann = await prisma.announcement.update({
      where: { id: parseInt(req.params.id) },
      data: { title, content, isPinned },
      include: { author: { select: { firstName: true, lastName: true } } },
    });
    res.json(ann);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/announcements/:id
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await prisma.announcement.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
