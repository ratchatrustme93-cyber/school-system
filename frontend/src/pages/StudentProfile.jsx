import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  User, Phone, Mail, BookOpen, School, Users,
  Upload, ArrowLeft, GraduationCap, CalendarDays,
} from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';

const API = 'http://localhost:3006';

const GRADE_COLOR = {
  A:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  'B+':'bg-blue-50 text-blue-700 border-blue-200',
  B:   'bg-blue-50 text-blue-600 border-blue-200',
  'C+':'bg-amber-50 text-amber-700 border-amber-200',
  C:   'bg-amber-50 text-amber-600 border-amber-200',
  'D+':'bg-orange-50 text-orange-700 border-orange-200',
  D:   'bg-orange-50 text-orange-600 border-orange-200',
  F:   'bg-red-50 text-red-700 border-red-200',
};

function Avatar({ src, name, size = 'lg', onUpload }) {
  const fileRef = useRef();
  const initials = name ? name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() : '?';
  const colors = ['bg-indigo-500', 'bg-violet-500', 'bg-sky-500', 'bg-teal-500', 'bg-rose-500'];
  const color = colors[(initials.charCodeAt(0) || 0) % colors.length];

  const sizeClass = size === 'lg'
    ? 'w-28 h-28 text-3xl'
    : 'w-10 h-10 text-sm';

  return (
    <div className="relative inline-block">
      <div className={`${sizeClass} rounded-full overflow-hidden flex items-center justify-center font-semibold text-white ${src ? '' : color}`}>
        {src
          ? <img src={`${API}${src}`} alt={name} className="w-full h-full object-cover" />
          : initials
        }
      </div>
      {onUpload && (
        <>
          <button
            onClick={() => fileRef.current.click()}
            className="absolute bottom-0 right-0 bg-white border border-gray-200 rounded-full p-1 shadow-sm hover:bg-gray-50 transition-colors"
          >
            <Upload size={12} className="text-gray-500" />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onUpload}
          />
        </>
      )}
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon size={15} className="text-gray-400 mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm text-gray-700 font-medium">{value}</p>
      </div>
    </div>
  );
}

function SectionCard({ title, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-50 flex items-center gap-2">
        <Icon size={14} className="text-indigo-500" />
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export default function StudentProfile() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const studentId = id === 'me' ? me.id : parseInt(id);
  const canEdit = me.role === 'ADMIN' || me.id === studentId;

  useEffect(() => {
    api.get(`/users/${studentId}/profile`)
      .then(r => setStudent(r.data))
      .catch(e => setError(e.response?.data?.error || 'โหลดข้อมูลไม่สำเร็จ'));
  }, [studentId]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('avatar', file);
      const res = await api.post(`/users/${studentId}/avatar`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setStudent(prev => ({ ...prev, avatar: res.data.avatar }));
    } catch (err) {
      setError(err.response?.data?.error || 'อัปโหลดไม่สำเร็จ');
    } finally {
      setUploading(false);
    }
  };

  if (error) {
    return (
      <Layout>
        <div className="p-6">
          <p className="text-red-500 text-sm">{error}</p>
        </div>
      </Layout>
    );
  }

  if (!student) {
    return (
      <Layout>
        <div className="p-6 text-sm text-gray-400">กำลังโหลด...</div>
      </Layout>
    );
  }

  const activeRoom = student.studentRooms?.find(r => r.academicYear?.isActive) || student.studentRooms?.[0];
  const activeEnrollments = student.enrollments?.filter(e => e.teacherSubject?.term?.academicYear?.isActive);

  return (
    <Layout>
      <div className="p-6 max-w-4xl">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 mb-5 transition-colors"
        >
          <ArrowLeft size={14} /> กลับ
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {/* ── คอลัมน์ซ้าย: รูปโปรไฟล์ + ข้อมูลส่วนตัว ── */}
          <div className="md:col-span-1 space-y-4">
            {/* Profile Card */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col items-center text-center">
              {uploading
                ? <div className="w-28 h-28 rounded-full bg-gray-100 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-500 border-t-transparent" /></div>
                : <Avatar
                    src={student.avatar}
                    name={`${student.firstName} ${student.lastName}`}
                    size="lg"
                    onUpload={canEdit ? handleAvatarUpload : null}
                  />
              }
              <div className="mt-3">
                <h2 className="font-semibold text-gray-800 text-base">
                  {student.firstName} {student.lastName}
                </h2>
                {student.studentCode && (
                  <p className="text-xs text-indigo-600 font-mono mt-0.5 bg-indigo-50 px-2 py-0.5 rounded-full inline-block">
                    {student.studentCode}
                  </p>
                )}
              </div>
              {activeRoom && (
                <div className="mt-2 text-xs text-gray-400">
                  {activeRoom.classroom.name} · {activeRoom.academicYear.name}
                </div>
              )}
            </div>

            {/* ข้อมูลติดต่อ */}
            <SectionCard title="ข้อมูลส่วนตัว" icon={User}>
              <div className="divide-y divide-gray-50">
                <InfoRow icon={Mail}     label="อีเมล"    value={student.email} />
                <InfoRow icon={Phone}    label="โทรศัพท์"  value={student.phone} />
                <InfoRow icon={School}   label="ห้องเรียน" value={activeRoom?.classroom?.name} />
                <InfoRow icon={GraduationCap} label="ครูประจำชั้น"
                  value={activeRoom?.classroom?.homeroomTeacher
                    ? `${activeRoom.classroom.homeroomTeacher.firstName} ${activeRoom.classroom.homeroomTeacher.lastName}`
                    : null}
                />
                <InfoRow icon={CalendarDays} label="เข้าเรียนตั้งแต่"
                  value={new Date(student.createdAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                />
              </div>
            </SectionCard>
          </div>

          {/* ── คอลัมน์ขวา: ผู้ปกครอง + วิชาเรียน ── */}
          <div className="md:col-span-2 space-y-4">

            {/* ผู้ปกครอง */}
            <SectionCard title="ผู้ปกครอง / ผู้มีอำนาจปกครอง" icon={Users}>
              {student.asStudent?.length > 0 ? (
                <div className="space-y-3">
                  {student.asStudent.map(link => (
                    <div key={link.id} className="flex items-center gap-4 p-3 rounded-lg bg-slate-50 border border-gray-100">
                      <Avatar
                        src={link.parent.avatar}
                        name={`${link.parent.firstName} ${link.parent.lastName}`}
                        size="sm"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-gray-700">
                            {link.parent.firstName} {link.parent.lastName}
                          </p>
                          <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100">
                            {link.relation}
                          </span>
                        </div>
                        <div className="flex gap-4 mt-1">
                          {link.parent.phone && (
                            <a href={`tel:${link.parent.phone}`} className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-600 transition-colors">
                              <Phone size={10} /> {link.parent.phone}
                            </a>
                          )}
                          {link.parent.email && (
                            <a href={`mailto:${link.parent.email}`} className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-600 transition-colors">
                              <Mail size={10} /> {link.parent.email}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">ยังไม่ได้ลงทะเบียนผู้ปกครอง</p>
              )}
            </SectionCard>

            {/* วิชาเรียนปัจจุบัน */}
            <SectionCard title="วิชาเรียน (ปีการศึกษาปัจจุบัน)" icon={BookOpen}>
              {activeEnrollments?.length > 0 ? (
                <div className="space-y-2">
                  {activeEnrollments.map(e => (
                    <div key={e.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-700">{e.teacherSubject.subject.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {e.teacherSubject.teacher.firstName} {e.teacherSubject.teacher.lastName}
                          {' · '}ภาค {e.teacherSubject.term.termNumber}
                          {' · '}{e.teacherSubject.subject.credits} หน่วยกิต
                        </p>
                      </div>
                      {e.grade?.grade ? (
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${GRADE_COLOR[e.grade.grade] || 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                          {e.grade.grade}
                          {e.grade.totalScore != null && <span className="ml-1 font-normal opacity-70">({e.grade.totalScore.toFixed(1)})</span>}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300 px-2.5 py-1 rounded-lg border border-dashed border-gray-200">รอผล</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">ยังไม่มีวิชาที่ลงทะเบียน</p>
              )}
            </SectionCard>

            {/* ประวัติห้องเรียน */}
            {student.studentRooms?.length > 1 && (
              <SectionCard title="ประวัติห้องเรียน" icon={School}>
                <div className="space-y-1.5">
                  {student.studentRooms.map(r => (
                    <div key={r.id} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                      <span className="text-gray-700 font-medium">{r.classroom.name}</span>
                      <span className="text-gray-400 text-xs">{r.academicYear.name}</span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
