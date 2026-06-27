require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const hash = (p) => bcrypt.hash(p, 10);

// ─── ครู ──────────────────────────────────────────────────────────────────────
const TEACHERS = [
  { email: 'somchai@school.com',    firstName: 'สมชาย',      lastName: 'ใจดี',         phone: '081-100-0001' },
  { email: 'malee@school.com',      firstName: 'มาลี',        lastName: 'สุขสันต์',      phone: '081-100-0002' },
  { email: 'wichai@school.com',     firstName: 'วิชัย',       lastName: 'เก่งมาก',       phone: '081-100-0003' },
  { email: 'nipa@school.com',       firstName: 'นิภา',        lastName: 'รักเรียน',      phone: '081-100-0004' },
  { email: 'prasert@school.com',    firstName: 'ประเสริฐ',    lastName: 'ทองคำ',         phone: '081-100-0005' },
  { email: 'sumalee@school.com',    firstName: 'สุมาลี',      lastName: 'งามพริ้ง',      phone: '081-100-0006' },
  { email: 'kitti@school.com',      firstName: 'กิตติ',       lastName: 'ศรีวิไล',       phone: '081-100-0007' },
  { email: 'anchana@school.com',    firstName: 'อัญชนา',      lastName: 'แก้วมณี',       phone: '081-100-0008' },
  { email: 'prayoon@school.com',    firstName: 'ประยูร',      lastName: 'มีชัย',         phone: '081-100-0009' },
  { email: 'ratchanee@school.com',  firstName: 'รัชนี',       lastName: 'บุญมี',         phone: '081-100-0010' },
  { email: 'somsak@school.com',     firstName: 'สมศักดิ์',    lastName: 'วงศ์ดี',        phone: '081-100-0011' },
  { email: 'kannika@school.com',    firstName: 'กัณณิกา',     lastName: 'พรหมสุข',       phone: '081-100-0012' },
];

// ─── นักเรียน ─────────────────────────────────────────────────────────────────
const STUDENTS = [
  // ม.1/1
  { code: 'STD001', firstName: 'อานนท์',      lastName: 'สมใจ' },
  { code: 'STD002', firstName: 'บุษบา',       lastName: 'แสงทอง' },
  { code: 'STD003', firstName: 'ชัยวัฒน์',    lastName: 'มีสุข' },
  { code: 'STD004', firstName: 'ดาริน',       lastName: 'วงศ์งาม' },
  { code: 'STD005', firstName: 'เอกชัย',      lastName: 'ทองดี' },
  { code: 'STD006', firstName: 'นภัสสร',      lastName: 'ดาวเรือง' },
  { code: 'STD007', firstName: 'ธนกร',        lastName: 'พานทอง' },
  // ม.1/2
  { code: 'STD008', firstName: 'ฝนทิพย์',     lastName: 'น้ำใส' },
  { code: 'STD009', firstName: 'กิตติพงษ์',   lastName: 'ศรีวิไล' },
  { code: 'STD010', firstName: 'หญิงน้อย',    lastName: 'พรมมา' },
  { code: 'STD011', firstName: 'ธนพล',        lastName: 'เจริญสุข' },
  { code: 'STD012', firstName: 'อรทัย',       lastName: 'ดวงจันทร์' },
  { code: 'STD013', firstName: 'พิมพ์ชนก',    lastName: 'อัมพรวิไล' },
  { code: 'STD014', firstName: 'วรวิทย์',     lastName: 'โชคชัย' },
  // ม.1/3
  { code: 'STD015', firstName: 'ปิยะ',        lastName: 'แก้วใส' },
  { code: 'STD016', firstName: 'วรรณิดา',     lastName: 'สีดาวัลย์' },
  { code: 'STD017', firstName: 'ณัฐวุฒิ',     lastName: 'โชคดี' },
  { code: 'STD018', firstName: 'สุนิสา',      lastName: 'พันธุ์งาม' },
  { code: 'STD019', firstName: 'ภูวดล',       lastName: 'ยิ้มแย้ม' },
  { code: 'STD020', firstName: 'ปณิดา',       lastName: 'รุ่งเรือง' },
  { code: 'STD021', firstName: 'ศิวกร',       lastName: 'บุญเลิศ' },
  // ม.2/1
  { code: 'STD022', firstName: 'กมลชนก',      lastName: 'ศรีสุวรรณ' },
  { code: 'STD023', firstName: 'ธีรภัทร',     lastName: 'เพชรงาม' },
  { code: 'STD024', firstName: 'อภิญญา',      lastName: 'ไชยมงคล' },
  { code: 'STD025', firstName: 'วัชรพล',      lastName: 'ตันติกุล' },
  { code: 'STD026', firstName: 'ชลธิชา',      lastName: 'พลอยงาม' },
  { code: 'STD027', firstName: 'ปรัชญา',      lastName: 'สิทธิชัย' },
  { code: 'STD028', firstName: 'มนัสนันท์',   lastName: 'ทวีสุข' },
  // ม.2/2
  { code: 'STD029', firstName: 'จีรวรรณ',     lastName: 'สุทธิรักษ์' },
  { code: 'STD030', firstName: 'ภัทรพล',      lastName: 'อินทรีย์' },
  { code: 'STD031', firstName: 'สุภาพร',      lastName: 'ชัยภูมิ' },
  { code: 'STD032', firstName: 'กวินท์',      lastName: 'ลีลาวงศ์' },
  { code: 'STD033', firstName: 'พัชรินทร์',   lastName: 'มาลาวงศ์' },
  { code: 'STD034', firstName: 'ประสิทธิ์',   lastName: 'หมายดี' },
  { code: 'STD035', firstName: 'สายพิณ',      lastName: 'เรืองศรี' },
  // ม.2/3
  { code: 'STD036', firstName: 'ฐิตินันท์',   lastName: 'วีรวงศ์' },
  { code: 'STD037', firstName: 'ชินวัตร',     lastName: 'พงษ์ไพร' },
  { code: 'STD038', firstName: 'ลลิตา',       lastName: 'เฉลิมพล' },
  { code: 'STD039', firstName: 'พงศกร',       lastName: 'อ่อนน้อม' },
  { code: 'STD040', firstName: 'สิริกาญจน์',  lastName: 'โกมลวัฒน์' },
  { code: 'STD041', firstName: 'ภาณุวัฒน์',   lastName: 'ขันทอง' },
  { code: 'STD042', firstName: 'อนุชา',       lastName: 'เขียวงาม' },
  // ม.3/1
  { code: 'STD043', firstName: 'ศิริวรรณ',    lastName: 'แสนดี' },
  { code: 'STD044', firstName: 'ธนวัฒน์',     lastName: 'คงสุวรรณ' },
  { code: 'STD045', firstName: 'นัทธ์ชนัน',   lastName: 'รื่นเริง' },
  { code: 'STD046', firstName: 'ปฐมพร',       lastName: 'ภักดีชน' },
  { code: 'STD047', firstName: 'สุรเดช',      lastName: 'สายทอง' },
  { code: 'STD048', firstName: 'กนกพร',       lastName: 'วัฒนา' },
  { code: 'STD049', firstName: 'ธิดารัตน์',   lastName: 'พุทธิมา' },
  // ม.3/2
  { code: 'STD050', firstName: 'อิทธิพล',     lastName: 'กังวาล' },
  { code: 'STD051', firstName: 'วิภาวี',      lastName: 'ศุภมิตร' },
  { code: 'STD052', firstName: 'ชัยชนะ',      lastName: 'หาญกล้า' },
  { code: 'STD053', firstName: 'กาญจนา',      lastName: 'เสนาะกลิ่น' },
  { code: 'STD054', firstName: 'พิสิษฐ์',     lastName: 'สาระกิจ' },
  { code: 'STD055', firstName: 'รุ่งนภา',     lastName: 'ทิพยมณฑล' },
  { code: 'STD056', firstName: 'วสันต์',      lastName: 'ไพรสาณ' },
];

// ─── ผู้ปกครอง ────────────────────────────────────────────────────────────────
const PARENTS = [
  { email: 'p001@gmail.com', firstName: 'สุรชัย',     lastName: 'สมใจ',        phone: '089-200-0001', kids: ['STD001'] },
  { email: 'p002@gmail.com', firstName: 'กนกวรรณ',    lastName: 'แสงทอง',      phone: '089-200-0002', kids: ['STD002'] },
  { email: 'p003@gmail.com', firstName: 'ประสิทธิ์',   lastName: 'มีสุข',        phone: '089-200-0003', kids: ['STD003', 'STD022'] },
  { email: 'p004@gmail.com', firstName: 'วิภาวดี',     lastName: 'ทองดี',        phone: '089-200-0004', kids: ['STD005', 'STD006'] },
  { email: 'p005@gmail.com', firstName: 'มนตรี',       lastName: 'ดาวเรือง',     phone: '089-200-0005', kids: ['STD004', 'STD007'] },
  { email: 'p006@gmail.com', firstName: 'รัตนา',       lastName: 'น้ำใส',        phone: '089-200-0006', kids: ['STD008'] },
  { email: 'p007@gmail.com', firstName: 'ไพโรจน์',     lastName: 'พรมมา',        phone: '089-200-0007', kids: ['STD009', 'STD010'] },
  { email: 'p008@gmail.com', firstName: 'สมศรี',       lastName: 'เจริญสุข',     phone: '089-200-0008', kids: ['STD011', 'STD029'] },
  { email: 'p009@gmail.com', firstName: 'ธวัชชัย',     lastName: 'ดวงจันทร์',    phone: '089-200-0009', kids: ['STD012', 'STD013'] },
  { email: 'p010@gmail.com', firstName: 'เพ็ญศรี',     lastName: 'โชคชัย',       phone: '089-200-0010', kids: ['STD014'] },
  { email: 'p011@gmail.com', firstName: 'วิโรจน์',     lastName: 'แก้วใส',       phone: '089-200-0011', kids: ['STD015', 'STD043'] },
  { email: 'p012@gmail.com', firstName: 'สุมาลี',      lastName: 'สีดาวัลย์',    phone: '089-200-0012', kids: ['STD016'] },
  { email: 'p013@gmail.com', firstName: 'ณรงค์',       lastName: 'โชคดี',        phone: '089-200-0013', kids: ['STD017', 'STD018'] },
  { email: 'p014@gmail.com', firstName: 'อารีย์',      lastName: 'ยิ้มแย้ม',     phone: '089-200-0014', kids: ['STD019', 'STD020'] },
  { email: 'p015@gmail.com', firstName: 'บัญชา',       lastName: 'รุ่งเรือง',    phone: '089-200-0015', kids: ['STD021'] },
  { email: 'p016@gmail.com', firstName: 'ลัดดา',       lastName: 'ศรีสุวรรณ',    phone: '089-200-0016', kids: ['STD022'] },
  { email: 'p017@gmail.com', firstName: 'สุชาติ',      lastName: 'เพชรงาม',      phone: '089-200-0017', kids: ['STD023', 'STD024'] },
  { email: 'p018@gmail.com', firstName: 'ศิริพร',      lastName: 'ตันติกุล',     phone: '089-200-0018', kids: ['STD025', 'STD026'] },
  { email: 'p019@gmail.com', firstName: 'ทองดี',       lastName: 'สิทธิชัย',     phone: '089-200-0019', kids: ['STD027', 'STD028'] },
  { email: 'p020@gmail.com', firstName: 'นลินี',       lastName: 'ทวีสุข',       phone: '089-200-0020', kids: ['STD030'] },
  { email: 'p021@gmail.com', firstName: 'สงวน',        lastName: 'สุทธิรักษ์',   phone: '089-200-0021', kids: ['STD031', 'STD032'] },
  { email: 'p022@gmail.com', firstName: 'จิตรา',       lastName: 'อินทรีย์',     phone: '089-200-0022', kids: ['STD033', 'STD034'] },
  { email: 'p023@gmail.com', firstName: 'พิมล',        lastName: 'มาลาวงศ์',     phone: '089-200-0023', kids: ['STD035', 'STD036'] },
  { email: 'p024@gmail.com', firstName: 'เกรียงศักดิ์', lastName: 'วีรวงศ์',     phone: '089-200-0024', kids: ['STD037', 'STD038'] },
  { email: 'p025@gmail.com', firstName: 'สมพิศ',       lastName: 'พงษ์ไพร',      phone: '089-200-0025', kids: ['STD039', 'STD040'] },
  { email: 'p026@gmail.com', firstName: 'ปิยะนุช',     lastName: 'ขันทอง',       phone: '089-200-0026', kids: ['STD041', 'STD042'] },
  { email: 'p027@gmail.com', firstName: 'มานพ',        lastName: 'แสนดี',        phone: '089-200-0027', kids: ['STD043', 'STD044'] },
  { email: 'p028@gmail.com', firstName: 'เสาวณีย์',    lastName: 'รื่นเริง',     phone: '089-200-0028', kids: ['STD045', 'STD046'] },
  { email: 'p029@gmail.com', firstName: 'ณัฐพล',       lastName: 'สายทอง',       phone: '089-200-0029', kids: ['STD047', 'STD048'] },
  { email: 'p030@gmail.com', firstName: 'ขนิษฐา',      lastName: 'พุทธิมา',      phone: '089-200-0030', kids: ['STD049', 'STD050'] },
  { email: 'p031@gmail.com', firstName: 'ประพัฒน์',    lastName: 'กังวาล',       phone: '089-200-0031', kids: ['STD051', 'STD052'] },
  { email: 'p032@gmail.com', firstName: 'อำพัน',       lastName: 'ศุภมิตร',      phone: '089-200-0032', kids: ['STD053', 'STD054'] },
  { email: 'p033@gmail.com', firstName: 'วันดี',       lastName: 'สาระกิจ',      phone: '089-200-0033', kids: ['STD055', 'STD056'] },
];

async function main() {
  console.log('Clearing old data...');
  await prisma.grade.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.studentLog.deleteMany({});
  await prisma.enrollment.deleteMany({});
  await prisma.schedule.deleteMany({});
  await prisma.teacherSubject.deleteMany({});
  await prisma.studentClassroom.deleteMany({});
  await prisma.parentStudent.deleteMany({});
  await prisma.announcement.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.classroom.deleteMany({});
  await prisma.subject.deleteMany({});
  await prisma.term.deleteMany({});
  await prisma.academicYear.deleteMany({});

  console.log('Seeding...');;

  // ── Admin ──────────────────────────────────────────────────────────────────
  await prisma.user.create({
    data: { email: 'admin@school.com', password: await hash('admin1234'), firstName: 'ผู้ดูแล', lastName: 'ระบบ', role: 'ADMIN' },
  });

  // ── ครู ───────────────────────────────────────────────────────────────────
  const teachers = [];
  for (const t of TEACHERS) {
    const rec = await prisma.user.create({
      data: { ...t, password: await hash('teacher1234'), role: 'TEACHER' },
    });
    teachers.push(rec);
  }

  // ── นักเรียน ──────────────────────────────────────────────────────────────
  const studentMap = {};
  let idx = 1;
  for (const s of STUDENTS) {
    const email = `std${String(idx).padStart(3, '0')}@school.com`;
    const rec = await prisma.user.create({
      data: { email, password: await hash('student1234'), role: 'STUDENT', firstName: s.firstName, lastName: s.lastName, studentCode: s.code },
    });
    studentMap[s.code] = rec;
    idx++;
  }

  // ── ผู้ปกครอง ─────────────────────────────────────────────────────────────
  for (const p of PARENTS) {
    const { kids, ...pData } = p;
    const parent = await prisma.user.create({
      data: { ...pData, password: await hash('parent1234'), role: 'PARENT' },
    });
    for (const code of kids) {
      const student = studentMap[code];
      if (!student) continue;
      await prisma.parentStudent.create({
        data: { studentId: student.id, parentId: parent.id, relation: 'parent' },
      });
    }
  }

  // ── ปีการศึกษา + ภาคเรียน ─────────────────────────────────────────────────
  const academicYear = await prisma.academicYear.create({
    data: { year: 2568, name: 'ปีการศึกษา 2568', isActive: true },
  });
  const term1 = await prisma.term.create({
    data: { academicYearId: academicYear.id, termNumber: 1, startDate: new Date('2025-05-12'), endDate: new Date('2025-10-10') },
  });
  await prisma.term.create({
    data: { academicYearId: academicYear.id, termNumber: 2, startDate: new Date('2025-11-01'), endDate: new Date('2026-03-20') },
  });

  // ── ห้องเรียน 8 ห้อง ──────────────────────────────────────────────────────
  const roomDefs = [
    { name: 'ม.1/1', level: 'ม.1', teacher: teachers[0]  },
    { name: 'ม.1/2', level: 'ม.1', teacher: teachers[1]  },
    { name: 'ม.1/3', level: 'ม.1', teacher: teachers[4]  },
    { name: 'ม.2/1', level: 'ม.2', teacher: teachers[2]  },
    { name: 'ม.2/2', level: 'ม.2', teacher: teachers[5]  },
    { name: 'ม.2/3', level: 'ม.2', teacher: teachers[8]  },
    { name: 'ม.3/1', level: 'ม.3', teacher: teachers[6]  },
    { name: 'ม.3/2', level: 'ม.3', teacher: teachers[9]  },
  ];
  const rooms = [];
  for (const r of roomDefs) {
    const room = await prisma.classroom.create({
      data: { name: r.name, level: r.level, homeroomTeacherId: r.teacher.id },
    });
    rooms.push(room);
  }

  // ── นักเรียนประจำห้อง ──────────────────────────────────────────────────────
  const roomStudents = [
    { room: rooms[0], codes: ['STD001','STD002','STD003','STD004','STD005','STD006','STD007'] },
    { room: rooms[1], codes: ['STD008','STD009','STD010','STD011','STD012','STD013','STD014'] },
    { room: rooms[2], codes: ['STD015','STD016','STD017','STD018','STD019','STD020','STD021'] },
    { room: rooms[3], codes: ['STD022','STD023','STD024','STD025','STD026','STD027','STD028'] },
    { room: rooms[4], codes: ['STD029','STD030','STD031','STD032','STD033','STD034','STD035'] },
    { room: rooms[5], codes: ['STD036','STD037','STD038','STD039','STD040','STD041','STD042'] },
    { room: rooms[6], codes: ['STD043','STD044','STD045','STD046','STD047','STD048','STD049'] },
    { room: rooms[7], codes: ['STD050','STD051','STD052','STD053','STD054','STD055','STD056'] },
  ];
  for (const { room, codes } of roomStudents) {
    for (const code of codes) {
      const student = studentMap[code];
      if (!student) continue;
      await prisma.studentClassroom.create({
        data: { studentId: student.id, classroomId: room.id, academicYearId: academicYear.id },
      });
    }
  }

  // ── วิชา ──────────────────────────────────────────────────────────────────
  const subjectDefs = [
    { code: 'MATH101', name: 'คณิตศาสตร์ ม.1',   credits: 1.5, level: 'ม.1' },
    { code: 'THAI101', name: 'ภาษาไทย ม.1',       credits: 1.5, level: 'ม.1' },
    { code: 'ENG101',  name: 'ภาษาอังกฤษ ม.1',    credits: 1.5, level: 'ม.1' },
    { code: 'SCI101',  name: 'วิทยาศาสตร์ ม.1',   credits: 1.5, level: 'ม.1' },
    { code: 'SOC101',  name: 'สังคมศึกษา ม.1',    credits: 1.0, level: 'ม.1' },
    { code: 'ART101',  name: 'ศิลปะ ม.1',          credits: 1.0, level: 'ม.1' },
    { code: 'MATH201', name: 'คณิตศาสตร์ ม.2',    credits: 1.5, level: 'ม.2' },
    { code: 'THAI201', name: 'ภาษาไทย ม.2',       credits: 1.5, level: 'ม.2' },
    { code: 'ENG201',  name: 'ภาษาอังกฤษ ม.2',    credits: 1.5, level: 'ม.2' },
    { code: 'SCI201',  name: 'วิทยาศาสตร์ ม.2',   credits: 1.5, level: 'ม.2' },
    { code: 'SOC201',  name: 'สังคมศึกษา ม.2',    credits: 1.0, level: 'ม.2' },
    { code: 'MATH301', name: 'คณิตศาสตร์ ม.3',    credits: 1.5, level: 'ม.3' },
    { code: 'THAI301', name: 'ภาษาไทย ม.3',       credits: 1.5, level: 'ม.3' },
    { code: 'ENG301',  name: 'ภาษาอังกฤษ ม.3',    credits: 1.5, level: 'ม.3' },
    { code: 'SCI301',  name: 'วิทยาศาสตร์ ม.3',   credits: 1.5, level: 'ม.3' },
    { code: 'COMP301', name: 'คอมพิวเตอร์ ม.3',   credits: 1.0, level: 'ม.3' },
  ];
  const subjectMap = {};
  for (const s of subjectDefs) {
    const rec = await prisma.subject.create({ data: s });
    subjectMap[s.code] = rec;
  }

  // ── TeacherSubject ─────────────────────────────────────────────────────────
  // t[0]=สมชาย(MATH), t[1]=มาลี(THAI), t[2]=วิชัย(SCI), t[3]=นิภา(ENG)
  // t[4]=ประเสริฐ(MATH/ม.1/3+ม.2), t[5]=สุมาลี(THAI/ม.2), t[6]=กิตติ(MATH/ม.3)
  // t[7]=อัญชนา(ENG/ม.3), t[8]=ประยูร(SCI/ม.2), t[9]=รัชนี(THAI/ม.3)
  // t[10]=สมศักดิ์(SOC), t[11]=กัณณิกา(ART/COMP)
  const tsDefs = [
    // ม.1/1
    { t: 0,  sub: 'MATH101', r: 0 }, { t: 1,  sub: 'THAI101', r: 0 },
    { t: 3,  sub: 'ENG101',  r: 0 }, { t: 2,  sub: 'SCI101',  r: 0 },
    { t: 10, sub: 'SOC101',  r: 0 }, { t: 11, sub: 'ART101',  r: 0 },
    // ม.1/2
    { t: 0,  sub: 'MATH101', r: 1 }, { t: 1,  sub: 'THAI101', r: 1 },
    { t: 3,  sub: 'ENG101',  r: 1 }, { t: 2,  sub: 'SCI101',  r: 1 },
    { t: 10, sub: 'SOC101',  r: 1 }, { t: 11, sub: 'ART101',  r: 1 },
    // ม.1/3
    { t: 4,  sub: 'MATH101', r: 2 }, { t: 1,  sub: 'THAI101', r: 2 },
    { t: 3,  sub: 'ENG101',  r: 2 }, { t: 2,  sub: 'SCI101',  r: 2 },
    { t: 10, sub: 'SOC101',  r: 2 },
    // ม.2/1
    { t: 0,  sub: 'MATH201', r: 3 }, { t: 5,  sub: 'THAI201', r: 3 },
    { t: 3,  sub: 'ENG201',  r: 3 }, { t: 8,  sub: 'SCI201',  r: 3 },
    { t: 10, sub: 'SOC201',  r: 3 },
    // ม.2/2
    { t: 4,  sub: 'MATH201', r: 4 }, { t: 5,  sub: 'THAI201', r: 4 },
    { t: 3,  sub: 'ENG201',  r: 4 }, { t: 8,  sub: 'SCI201',  r: 4 },
    { t: 10, sub: 'SOC201',  r: 4 },
    // ม.2/3
    { t: 4,  sub: 'MATH201', r: 5 }, { t: 5,  sub: 'THAI201', r: 5 },
    { t: 7,  sub: 'ENG201',  r: 5 }, { t: 8,  sub: 'SCI201',  r: 5 },
    // ม.3/1
    { t: 6,  sub: 'MATH301', r: 6 }, { t: 9,  sub: 'THAI301', r: 6 },
    { t: 7,  sub: 'ENG301',  r: 6 }, { t: 2,  sub: 'SCI301',  r: 6 },
    { t: 11, sub: 'COMP301', r: 6 },
    // ม.3/2
    { t: 6,  sub: 'MATH301', r: 7 }, { t: 9,  sub: 'THAI301', r: 7 },
    { t: 7,  sub: 'ENG301',  r: 7 }, { t: 2,  sub: 'SCI301',  r: 7 },
    { t: 11, sub: 'COMP301', r: 7 },
  ];

  const tsRecords = [];
  for (const ts of tsDefs) {
    const rec = await prisma.teacherSubject.create({
      data: { teacherId: teachers[ts.t].id, subjectId: subjectMap[ts.sub].id, classroomId: rooms[ts.r].id, termId: term1.id },
    });
    tsRecords.push({ roomIdx: ts.r, tsId: rec.id });
  }

  // ── Enrollment ─────────────────────────────────────────────────────────────
  for (const { room, codes } of roomStudents) {
    const roomIdx = rooms.indexOf(room);
    const roomTs = tsRecords.filter(ts => ts.roomIdx === roomIdx);
    for (const code of codes) {
      const student = studentMap[code];
      if (!student) continue;
      for (const ts of roomTs) {
        await prisma.enrollment.create({
          data: { studentId: student.id, teacherSubjectId: ts.tsId },
        });
      }
    }
  }

  console.log('\nDone!');
  console.log('');
  console.log('  Admin        : admin@school.com     / admin1234');
  console.log('  ครู (12)     : somchai@school.com   / teacher1234');
  console.log('  นักเรียน (56): std001@school.com    / student1234  [STD001-STD056]');
  console.log('  ผู้ปกครอง(33): p001@gmail.com       / parent1234   [p001-p033]');
  console.log('');
  console.log('  ห้องเรียน: ม.1/1-3 · ม.2/1-3 · ม.3/1-2  (7 คน/ห้อง)');
  console.log('  วิชา     : 16 วิชา — ม.1 (6) · ม.2 (5) · ม.3 (5)');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
