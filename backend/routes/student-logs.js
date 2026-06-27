const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const { isHomeroomOf, getHomeroomStudentIds } = require('../middleware/homeroom');

const router = express.Router();
const prisma = new PrismaClient();

const adminOrTeacher = (req, res, next) => {
  if (!['ADMIN', 'TEACHER'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  next();
};

const logInclude = {
  author: { select: { id: true, firstName: true, lastName: true, role: true } },
  student: { select: { id: true, firstName: true, lastName: true, studentCode: true } },
};

// GET /api/student-logs?studentId=X&type=X&severity=X
router.get('/', auth, async (req, res) => {
  try {
    const { studentId, type, severity } = req.query;
    let where = {};

    if (type) where.type = type;
    if (severity) where.severity = severity;

    if (req.user.role === 'ADMIN') {
      if (studentId) where.studentId = parseInt(studentId);
    } else if (req.user.role === 'TEACHER') {
      // ครูทั่วไป: ดูได้เฉพาะ log ที่ตัวเองเขียน
      // ครูประจำชั้น: ดูได้ทุก log ของนักเรียนในห้อง
      const homeroomIds = await getHomeroomStudentIds(req.user.id);
      if (studentId) {
        const sid = parseInt(studentId);
        const isHomeroom = homeroomIds.includes(sid);
        if (!isHomeroom) {
          // ครูทั่วไป — เห็นเฉพาะที่ตัวเองเขียน
          where.studentId = sid;
          where.authorId = req.user.id;
        } else {
          where.studentId = sid;
        }
      } else {
        // ไม่ระบุ studentId — เห็นเฉพาะของนักเรียนในห้อง + ที่ตัวเองเขียน
        where.OR = [
          { authorId: req.user.id },
          { studentId: { in: homeroomIds } },
        ];
      }
    } else if (req.user.role === 'STUDENT') {
      where.studentId = req.user.id;
    } else if (req.user.role === 'PARENT') {
      const children = await prisma.parentStudent.findMany({
        where: { parentId: req.user.id }, select: { studentId: true },
      });
      const childIds = children.map(c => c.studentId);
      if (studentId && !childIds.includes(parseInt(studentId))) return res.status(403).json({ error: 'Forbidden' });
      where.studentId = studentId ? parseInt(studentId) : { in: childIds };
      where.parentNotified = true;
    }

    const logs = await prisma.studentLog.findMany({
      where,
      include: logInclude,
      orderBy: { createdAt: 'desc' },
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/student-logs/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const log = await prisma.studentLog.findUnique({
      where: { id: parseInt(req.params.id) },
      include: logInclude,
    });
    if (!log) return res.status(404).json({ error: 'Not found' });

    if (req.user.role === 'STUDENT' && log.studentId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    if (req.user.role === 'PARENT') {
      const link = await prisma.parentStudent.findFirst({ where: { parentId: req.user.id, studentId: log.studentId } });
      if (!link || !log.parentNotified) return res.status(403).json({ error: 'Forbidden' });
    }

    res.json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/student-logs
router.post('/', auth, adminOrTeacher, async (req, res) => {
  try {
    const { studentId, type, severity, title, content, parentNotified } = req.body;
    const sid = parseInt(studentId);

    // ครูทั่วไปที่ไม่ใช่ประจำชั้น — เขียน log ได้เฉพาะนักเรียนที่ตัวเองสอน
    if (req.user.role === 'TEACHER') {
      const homeroom = await isHomeroomOf(req.user.id, sid);
      if (!homeroom) {
        const enrolled = await prisma.enrollment.findFirst({
          where: { studentId: sid, teacherSubject: { teacherId: req.user.id } },
        });
        if (!enrolled) return res.status(403).json({ error: 'ไม่มีสิทธิ์เขียนบันทึกให้นักเรียนคนนี้' });
      }
    }

    const log = await prisma.studentLog.create({
      data: {
        studentId: parseInt(studentId),
        authorId: req.user.id,
        type,
        severity: severity || 'LOW',
        title,
        content,
        parentNotified: parentNotified || false,
      },
      include: logInclude,
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/student-logs/:id
router.put('/:id', auth, adminOrTeacher, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const log = await prisma.studentLog.findUnique({ where: { id } });
    if (!log) return res.status(404).json({ error: 'Not found' });

    // Teacher แก้ได้เฉพาะที่ตัวเองเขียน, Admin แก้ได้ทั้งหมด
    if (req.user.role === 'TEACHER' && log.authorId !== req.user.id) {
      return res.status(403).json({ error: 'แก้ไขได้เฉพาะบันทึกของตัวเอง' });
    }

    const { type, severity, title, content, parentNotified } = req.body;
    const updated = await prisma.studentLog.update({
      where: { id },
      data: { type, severity, title, content, parentNotified },
      include: logInclude,
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/student-logs/:id
router.delete('/:id', auth, adminOrTeacher, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const log = await prisma.studentLog.findUnique({ where: { id } });
    if (!log) return res.status(404).json({ error: 'Not found' });

    if (req.user.role === 'TEACHER' && log.authorId !== req.user.id) {
      return res.status(403).json({ error: 'ลบได้เฉพาะบันทึกของตัวเอง' });
    }

    await prisma.studentLog.delete({ where: { id } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/student-logs/:id/notify — toggle parentNotified
router.patch('/:id/notify', auth, adminOrTeacher, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const log = await prisma.studentLog.findUnique({ where: { id } });
    if (!log) return res.status(404).json({ error: 'Not found' });

    const updated = await prisma.studentLog.update({
      where: { id },
      data: { parentNotified: !log.parentNotified },
      include: logInclude,
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
