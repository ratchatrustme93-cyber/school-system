const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// เช็คว่า teacherId เป็นครูประจำชั้นของ studentId ไหม (ปีการศึกษาที่ active)
async function isHomeroomOf(teacherId, studentId) {
  const link = await prisma.studentClassroom.findFirst({
    where: {
      studentId,
      academicYear: { isActive: true },
      classroom: { homeroomTeacherId: teacherId },
    },
  });
  return !!link;
}

// ดึงรายชื่อนักเรียนในห้องที่ครูเป็น homeroom (ปีปัจจุบัน)
async function getHomeroomStudentIds(teacherId) {
  const links = await prisma.studentClassroom.findMany({
    where: {
      academicYear: { isActive: true },
      classroom: { homeroomTeacherId: teacherId },
    },
    select: { studentId: true },
  });
  return links.map(l => l.studentId);
}

module.exports = { isHomeroomOf, getHomeroomStudentIds };
