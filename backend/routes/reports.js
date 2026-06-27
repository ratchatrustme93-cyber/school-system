const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/reports/dashboard — stats ตาม role
router.get('/dashboard', auth, async (req, res) => {
  try {
    const { role, id } = req.user;

    if (role === 'ADMIN') {
      const [students, teachers, classrooms, subjects, activeYear, announcements] = await Promise.all([
        prisma.user.count({ where: { role: 'STUDENT', isActive: true } }),
        prisma.user.count({ where: { role: 'TEACHER', isActive: true } }),
        prisma.classroom.count(),
        prisma.subject.count(),
        prisma.academicYear.findFirst({ where: { isActive: true } }),
        prisma.announcement.findMany({
          take: 3,
          orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
          include: { author: { select: { firstName: true, lastName: true } } },
        }),
      ]);
      return res.json({ role, students, teachers, classrooms, subjects, activeYear, announcements });
    }

    if (role === 'TEACHER') {
      const [teacherSubjects, homeroomClassrooms, announcements] = await Promise.all([
        prisma.teacherSubject.findMany({
          where: { teacherId: id },
          include: {
            subject: { select: { name: true, code: true } },
            classroom: { select: { name: true } },
            term: { include: { academicYear: { select: { year: true, isActive: true } } } },
            enrollments: { select: { id: true } },
          },
        }),
        prisma.classroom.findMany({
          where: { homeroomTeacherId: id },
          include: {
            students: {
              where: { academicYear: { isActive: true } },
              include: { student: { select: { id: true, firstName: true, lastName: true, studentCode: true } } },
            },
          },
        }),
        prisma.announcement.findMany({
          take: 3, orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
          include: { author: { select: { firstName: true, lastName: true } } },
        }),
      ]);
      const totalStudents = teacherSubjects.reduce((sum, ts) => sum + ts.enrollments.length, 0);
      return res.json({ role, teacherSubjects, totalStudents, homeroomClassrooms, announcements });
    }

    if (role === 'STUDENT') {
      const [enrollments, announcements] = await Promise.all([
        prisma.enrollment.findMany({
          where: { studentId: id },
          include: {
            grade: { select: { totalScore: true, grade: true } },
            teacherSubject: {
              include: {
                subject: { select: { name: true, code: true } },
                term: { include: { academicYear: { select: { year: true, isActive: true } } } },
              },
            },
            attendances: { select: { status: true } },
          },
        }),
        prisma.announcement.findMany({
          take: 3, orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
          include: { author: { select: { firstName: true, lastName: true } } },
        }),
      ]);

      const attendStats = enrollments.reduce((acc, e) => {
        e.attendances.forEach(a => { acc[a.status] = (acc[a.status] || 0) + 1; });
        return acc;
      }, {});

      return res.json({ role, enrollments, attendStats, announcements });
    }

    if (role === 'PARENT') {
      const children = await prisma.parentStudent.findMany({
        where: { parentId: id },
        include: {
          student: {
            select: {
              id: true, firstName: true, lastName: true, studentCode: true,
              enrollments: {
                include: {
                  grade: { select: { totalScore: true, grade: true } },
                  teacherSubject: {
                    include: { subject: { select: { name: true } }, term: { include: { academicYear: { select: { year: true } } } } },
                  },
                },
              },
            },
          },
        },
      });
      const announcements = await prisma.announcement.findMany({
        take: 3, orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
        include: { author: { select: { firstName: true, lastName: true } } },
      });
      return res.json({ role, children, announcements });
    }

    res.status(400).json({ error: 'Unknown role' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reports/transcript/:studentId — ข้อมูล transcript ครบ
router.get('/transcript/:studentId', auth, async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);

    // ตรวจสิทธิ์
    if (req.user.role === 'STUDENT' && req.user.id !== studentId) return res.status(403).json({ error: 'Forbidden' });
    if (req.user.role === 'PARENT') {
      const link = await prisma.parentStudent.findFirst({ where: { parentId: req.user.id, studentId } });
      if (!link) return res.status(403).json({ error: 'Forbidden' });
    }

    const student = await prisma.user.findUnique({
      where: { id: studentId },
      select: {
        id: true, firstName: true, lastName: true, studentCode: true, email: true,
        studentRooms: {
          include: {
            classroom: { select: { name: true, level: true } },
            academicYear: { select: { year: true, name: true } },
          },
          orderBy: { academicYear: { year: 'desc' } },
        },
        enrollments: {
          include: {
            grade: true,
            teacherSubject: {
              include: {
                subject: { select: { name: true, code: true, credits: true } },
                classroom: { select: { name: true } },
                term: { include: { academicYear: { select: { year: true, name: true } } } },
              },
            },
            attendances: { select: { status: true } },
          },
          orderBy: { teacherSubject: { term: { academicYear: { year: 'desc' } } } },
        },
      },
    });

    if (!student) return res.status(404).json({ error: 'Student not found' });

    // สรุปการเข้าเรียนต่อวิชา
    const enriched = student.enrollments.map(e => {
      const counts = { PRESENT: 0, ABSENT: 0, LEAVE: 0, LATE: 0 };
      e.attendances.forEach(a => counts[a.status]++);
      const total = Object.values(counts).reduce((s, v) => s + v, 0);
      return { ...e, attendSummary: { ...counts, total } };
    });

    res.json({ ...student, enrollments: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reports/attendance-summary?teacherSubjectId=X
router.get('/attendance-summary', auth, async (req, res) => {
  try {
    const { teacherSubjectId } = req.query;
    if (!teacherSubjectId) return res.status(400).json({ error: 'ต้องระบุ teacherSubjectId' });

    const enrollments = await prisma.enrollment.findMany({
      where: { teacherSubjectId: parseInt(teacherSubjectId) },
      include: {
        student: { select: { id: true, firstName: true, lastName: true, studentCode: true } },
        attendances: { orderBy: { date: 'asc' } },
      },
      orderBy: { student: { firstName: 'asc' } },
    });

    const summary = enrollments.map(e => {
      const counts = { PRESENT: 0, ABSENT: 0, LEAVE: 0, LATE: 0 };
      e.attendances.forEach(a => counts[a.status]++);
      const total = Object.values(counts).reduce((s, v) => s + v, 0);
      const pct = total > 0 ? Math.round((counts.PRESENT + counts.LATE) / total * 100) : 0;
      return { enrollmentId: e.id, student: e.student, ...counts, total, attendPct: pct };
    });

    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
