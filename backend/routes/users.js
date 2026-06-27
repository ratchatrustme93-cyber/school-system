const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '../public/avatars'),
    filename: (req, file, cb) => cb(null, `user-${req.params.id}-${Date.now()}${path.extname(file.originalname)}`),
  }),
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error('ไฟล์ต้องเป็นรูปภาพเท่านั้น'));
  },
  limits: { fileSize: 3 * 1024 * 1024 },
});

const router = express.Router();
const prisma = new PrismaClient();

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
  next();
};

// GET /api/users — list all users (admin) or filter by role
router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { role } = req.query;
    const users = await prisma.user.findMany({
      where: role ? { role } : {},
      select: {
        id: true, email: true, firstName: true, lastName: true,
        phone: true, role: true, isActive: true, studentCode: true,
        createdAt: true,
        asStudent: { include: { parent: { select: { id: true, firstName: true, lastName: true, phone: true } } } },
        asParent:  { include: { student: { select: { id: true, firstName: true, lastName: true, studentCode: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (req.user.role !== 'ADMIN' && req.user.id !== id) return res.status(403).json({ error: 'Forbidden' });

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true, email: true, firstName: true, lastName: true,
        phone: true, role: true, isActive: true, studentCode: true, createdAt: true,
        asStudent: { include: { parent: { select: { id: true, firstName: true, lastName: true, phone: true, relation: true } } } },
        asParent:  { include: { student: { select: { id: true, firstName: true, lastName: true, studentCode: true } } } },
      },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users — create user (admin)
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, role, studentCode } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already in use' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, firstName, lastName, phone, role, studentCode: studentCode || null },
    });
    const { password: _, ...rest } = user;
    res.status(201).json(rest);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/:id — update user (admin)
router.put('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { password, email, ...data } = req.body;
    if ('studentCode' in data) data.studentCode = data.studentCode || null;

    if (password) data.password = await bcrypt.hash(password, 10);
    if (email) {
      const existing = await prisma.user.findFirst({ where: { email, NOT: { id } } });
      if (existing) return res.status(400).json({ error: 'Email already in use' });
      data.email = email;
    }

    const user = await prisma.user.update({ where: { id }, data });
    const { password: _, ...rest } = user;
    res.json(rest);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/users/:id — deactivate (admin)
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.user.update({ where: { id }, data: { isActive: false } });
    res.json({ message: 'User deactivated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users/link-parent — เชื่อม student ↔ parent
router.post('/link-parent', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { studentId, parentId, relation } = req.body;
    const link = await prisma.parentStudent.create({
      data: { studentId, parentId, relation },
    });
    res.status(201).json(link);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'Already linked' });
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/users/link-parent — ยกเลิกการเชื่อม
router.delete('/link-parent', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { studentId, parentId } = req.body;
    await prisma.parentStudent.deleteMany({ where: { studentId, parentId } });
    res.json({ message: 'Unlinked' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/:id/profile — ข้อมูลโปรไฟล์ละเอียด (นักเรียน)
router.get('/:id/profile', authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { role, id: callerId } = req.user;

    // สิทธิ์: Admin เห็นทุกคน, Teacher เห็นนักเรียนในห้อง/วิชา, Student เห็นตัวเอง, Parent เห็นลูก
    if (role === 'STUDENT' && callerId !== id) return res.status(403).json({ error: 'Forbidden' });
    if (role === 'PARENT') {
      const link = await prisma.parentStudent.findFirst({ where: { parentId: callerId, studentId: id } });
      if (!link) return res.status(403).json({ error: 'Forbidden' });
    }
    if (role === 'TEACHER') {
      const enrolled = await prisma.enrollment.findFirst({
        where: { studentId: id, teacherSubject: { teacherId: callerId } },
      });
      const homeroom = await prisma.studentClassroom.findFirst({
        where: { studentId: id, classroom: { homeroomTeacherId: callerId } },
      });
      if (!enrolled && !homeroom) return res.status(403).json({ error: 'Forbidden' });
    }

    const student = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true, email: true, firstName: true, lastName: true,
        phone: true, role: true, studentCode: true, avatar: true, createdAt: true,
        asStudent: {
          include: {
            parent: {
              select: { id: true, firstName: true, lastName: true, phone: true, email: true, avatar: true },
            },
          },
        },
        studentRooms: {
          include: {
            classroom: {
              select: {
                id: true, name: true, level: true,
                homeroomTeacher: { select: { id: true, firstName: true, lastName: true } },
              },
            },
            academicYear: { select: { id: true, year: true, name: true, isActive: true } },
          },
          orderBy: { academicYear: { year: 'desc' } },
        },
        enrollments: {
          include: {
            grade: { select: { totalScore: true, grade: true } },
            teacherSubject: {
              include: {
                subject: { select: { name: true, code: true, credits: true } },
                teacher: { select: { id: true, firstName: true, lastName: true } },
                term: { include: { academicYear: { select: { year: true, isActive: true } } } },
              },
            },
          },
          orderBy: { teacherSubject: { term: { academicYear: { year: 'desc' } } } },
        },
      },
    });

    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users/:id/avatar — อัปโหลดรูปโปรไฟล์
router.post('/:id/avatar', authMiddleware, upload.single('avatar'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (req.user.role !== 'ADMIN' && req.user.id !== id) return res.status(403).json({ error: 'Forbidden' });
    if (!req.file) return res.status(400).json({ error: 'ไม่พบไฟล์' });

    // ลบไฟล์เก่า
    const old = await prisma.user.findUnique({ where: { id }, select: { avatar: true } });
    if (old?.avatar) {
      const oldPath = path.join(__dirname, '../public', old.avatar);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const avatarUrl = `/avatars/${req.file.filename}`;
    const updated = await prisma.user.update({
      where: { id },
      data: { avatar: avatarUrl },
      select: { id: true, avatar: true },
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
