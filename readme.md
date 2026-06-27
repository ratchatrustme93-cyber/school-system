# School System — CLAUDE.md

## Stack

- **Frontend**: React + Vite + Tailwind CSS (port 5173)
- **Backend**: Express + Prisma + PostgreSQL (port 3006)
- **DB**: `school_system`

## Quick Start

```bash
# Backend
cd backend && npm install && cp .env.example .env
npm run db:push && npm run dev

# Frontend
cd frontend && npm install && npm run dev
```

## Auth Pattern

JWT ใน localStorage → Axios interceptor → middleware/auth.js → req.user

## Roles

`ADMIN` / `TEACHER` / `STUDENT` / `PARENT`

---

## แผนพัฒนา (Development Phases)

### Phase 1 — Auth & User Management

- ระบบ Login / Logout (JWT)
- กำหนด Roles: `ADMIN`, `TEACHER`, `STUDENT`, `PARENT`
- Admin คนแรกที่ register ได้สิทธิ์ ADMIN อัตโนมัติ
- CRUD ผู้ใช้งาน (ครู, นักเรียน, ผู้ปกครอง)
- เชื่อม นักเรียน ↔ ผู้ปกครอง

---

### Phase 2 — Academic Structure

- จัดการ **ปีการศึกษา** (Academic Year) + **ภาคเรียน** (Term)
- จัดการ **ระดับชั้น + ห้องเรียน** (เช่น ม.1/1, ม.2/3)
- จัดการ **วิชา** (Subject): รหัสวิชา, ชื่อ, หน่วยกิต, ระดับชั้น
- กำหนดครูประจำวิชา
- กำหนดนักเรียนประจำห้อง

---

### Phase 3 — Teaching & Learning

- **ตารางสอน** (Schedule): วิชา + ครู + ห้อง + วัน/เวลา
- **การลงทะเบียนเรียน** (Enrollment): นักเรียน ↔ วิชา ↔ ภาคเรียน
- **บันทึกการเข้าเรียน** (Attendance): มา / ขาด / ลา / มาสาย
- **บันทึกคะแนนและเกรด** (Grades): คะแนนเก็บ, ปลายภาค, เกรดสุดท้าย

---

### Phase 4 — Reports & Communication

- **Dashboard** แยกตาม Role (Admin / ครู / นักเรียน / ผู้ปกครอง)
- **รายงานผลการเรียน** (Transcript) ดาวน์โหลด PDF
- **ระบบประกาศ/ข่าว** (Announcements)
- **สรุปการเข้าเรียน** แยกรายนักเรียน / รายวิชา

---

### Phase 5 — Student Log / Case History

- **ประวัติบันทึกรายนักเรียน** — ใครเขียน (ครู/Admin), วันที่, เรื่องอะไร
- **ประเภทบันทึก** (Log Type):
  - `BEHAVIOR` — พฤติกรรม (ดี / ต้องปรับปรุง)
  - `DISCIPLINE` — วินัย / โทษ
  - `COUNSELING` — พบแนะแนว / นักจิตวิทยา
  - `HEALTH` — สุขภาพ / อุบัติเหตุ
  - `ACHIEVEMENT` — ความสำเร็จ / รางวัล
  - `NOTE` — บันทึกทั่วไป
- **เนื้อหา** — รายละเอียด, แนบไฟล์ได้ (optional)
- **ระดับความสำคัญ** — `LOW` / `MEDIUM` / `HIGH`
- **แจ้งผู้ปกครอง** — flag ว่าแจ้งแล้วหรือยัง
- ดูประวัติทั้งหมดของนักเรียนได้ตาม timeline
