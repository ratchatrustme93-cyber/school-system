import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import { Users, BookOpen, School, GraduationCap, CheckSquare, XCircle, Clock, UserCheck, TrendingUp } from 'lucide-react';

const GRADE_COLOR = {
  A:   'text-emerald-600 font-semibold',
  'B+':'text-blue-600 font-semibold',
  B:   'text-blue-500',
  'C+':'text-amber-600',
  C:   'text-amber-500',
  'D+':'text-orange-500',
  D:   'text-orange-600',
  F:   'text-red-600 font-semibold',
};

const STAT_STYLES = [
  { gradient: 'from-indigo-500 to-indigo-600',  ring: 'ring-indigo-100',  icon: 'bg-indigo-400/20' },
  { gradient: 'from-violet-500 to-violet-600',  ring: 'ring-violet-100',  icon: 'bg-violet-400/20' },
  { gradient: 'from-sky-500 to-sky-600',        ring: 'ring-sky-100',     icon: 'bg-sky-400/20' },
  { gradient: 'from-teal-500 to-teal-600',      ring: 'ring-teal-100',    icon: 'bg-teal-400/20' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/reports/dashboard').then(r => setData(r.data));
  }, []);

  if (!data) {
    return (
      <Layout>
        <div className="p-8 flex items-center gap-3 text-gray-400 text-sm">
          <span className="inline-block w-4 h-4 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
          กำลังโหลด...
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8 max-w-5xl space-y-7">

        {/* Page header */}
        <div>
          <p className="text-xs text-indigo-400 font-semibold uppercase tracking-widest mb-1">Dashboard</p>
          <h1 className="text-2xl font-bold text-gray-900">
            ยินดีต้อนรับ, <span className="text-indigo-600">{user.firstName}</span>
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {data.activeYear ? `ปีการศึกษา ${data.activeYear.name}` : 'ภาพรวมระบบโรงเรียน'}
          </p>
        </div>

        {/* ── ADMIN ── */}
        {data.role === 'ADMIN' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'นักเรียน',  value: data.students,  icon: Users,        i: 0 },
                { label: 'ครู',       value: data.teachers,  icon: GraduationCap, i: 1 },
                { label: 'ห้องเรียน', value: data.classrooms, icon: School,       i: 2 },
                { label: 'วิชาเรียน', value: data.subjects,  icon: BookOpen,      i: 3 },
              ].map(({ label, value, icon: Icon, i }) => (
                <StatCard key={label} label={label} value={value} icon={Icon} style={STAT_STYLES[i]} />
              ))}
            </div>
            <AnnouncementList items={data.announcements} />
          </>
        )}

        {/* ── TEACHER ── */}
        {data.role === 'TEACHER' && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <StatCard label="วิชาที่สอน"    value={data.teacherSubjects.length} icon={BookOpen}  style={STAT_STYLES[0]} />
              <StatCard label="นักเรียนทั้งหมด" value={data.totalStudents}          icon={Users}     style={STAT_STYLES[2]} />
            </div>

            <Section title="วิชาที่รับผิดชอบ" icon={BookOpen}>
              {data.teacherSubjects.length > 0 ? data.teacherSubjects.map(ts => (
                <Row key={ts.id}
                  left={
                    <div>
                      <p className="font-medium text-gray-800">{ts.subject.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{ts.classroom.name} · ปี {ts.term.academicYear.year} ภาค {ts.term.termNumber}</p>
                    </div>
                  }
                  right={<Chip label={`${ts.enrollments.length} คน`} color="indigo" />}
                />
              )) : <Empty text="ยังไม่มีวิชาที่รับผิดชอบ" />}
            </Section>

            {data.homeroomClassrooms?.length > 0 && (
              <Section title="ห้องเรียนที่ดูแล" icon={UserCheck}>
                {data.homeroomClassrooms.map(r => (
                  <Row key={r.id}
                    left={<div><p className="font-medium text-gray-800">{r.name}</p><p className="text-xs text-gray-400 mt-0.5">{r.level}</p></div>}
                    right={<Chip label={`${r.students.length} คน`} color="teal" />}
                  />
                ))}
              </Section>
            )}
            <AnnouncementList items={data.announcements} />
          </>
        )}

        {/* ── STUDENT ── */}
        {data.role === 'STUDENT' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="วิชาที่ลงทะเบียน" value={data.enrollments.length}                            icon={BookOpen}    style={STAT_STYLES[0]} />
              <StatCard label="มาเรียน"           value={data.attendStats.PRESENT || 0}                     icon={CheckSquare} style={STAT_STYLES[2]} />
              <StatCard label="ขาดเรียน"          value={data.attendStats.ABSENT || 0}                      icon={XCircle}     style={{ gradient:'from-red-500 to-rose-600', ring:'ring-red-100', icon:'bg-red-400/20' }} />
              <StatCard label="ลา / สาย"          value={(data.attendStats.LEAVE||0)+(data.attendStats.LATE||0)} icon={Clock}   style={{ gradient:'from-amber-500 to-orange-500', ring:'ring-amber-100', icon:'bg-amber-400/20' }} />
            </div>

            <Section title="วิชาที่เรียน" icon={BookOpen}>
              {data.enrollments.length > 0 ? data.enrollments.map(e => (
                <Row key={e.id}
                  left={
                    <div>
                      <p className="font-medium text-gray-800">{e.teacherSubject.subject.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">ปี {e.teacherSubject.term.academicYear.year} ภาค {e.teacherSubject.term.termNumber}</p>
                    </div>
                  }
                  right={
                    <span className={`text-lg ${GRADE_COLOR[e.grade?.grade] || 'text-gray-200'}`}>
                      {e.grade?.grade ?? '—'}
                    </span>
                  }
                />
              )) : <Empty text="ยังไม่มีวิชาที่ลงทะเบียน" />}
            </Section>
            <AnnouncementList items={data.announcements} />
          </>
        )}

        {/* ── PARENT ── */}
        {data.role === 'PARENT' && (
          <>
            {data.children.map(c => (
              <Section key={c.id}
                title={`${c.student.firstName} ${c.student.lastName}`}
                subtitle={c.student.studentCode}
                icon={GraduationCap}
              >
                {c.student.enrollments.length > 0 ? c.student.enrollments.map(e => (
                  <Row key={e.id}
                    left={<p className="font-medium text-gray-800">{e.teacherSubject.subject.name}</p>}
                    right={<span className={`text-lg ${GRADE_COLOR[e.grade?.grade] || 'text-gray-200'}`}>{e.grade?.grade ?? '—'}</span>}
                  />
                )) : <Empty text="ยังไม่มีวิชาที่ลงทะเบียน" />}
              </Section>
            ))}
            {data.children.length === 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                <p className="text-gray-400 text-sm">ยังไม่มีข้อมูลบุตรหลาน</p>
              </div>
            )}
            <AnnouncementList items={data.announcements} />
          </>
        )}
      </div>
    </Layout>
  );
}

// ── Sub-components ────────────────────────────────────────────

function StatCard({ label, value, icon: Icon, style }) {
  return (
    <div className={`relative bg-gradient-to-br ${style.gradient} rounded-2xl p-5 overflow-hidden ring-4 ${style.ring}`}>
      <div className={`absolute top-3 right-3 w-9 h-9 rounded-xl ${style.icon} flex items-center justify-center`}>
        <Icon size={17} className="text-white" strokeWidth={1.75} />
      </div>
      <p className="text-white/70 text-xs font-medium mb-1">{label}</p>
      <p className="text-white text-3xl font-bold">{value ?? '—'}</p>
      <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-white/5" />
    </div>
  );
}

function Section({ title, subtitle, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
        {Icon && <Icon size={15} className="text-indigo-500" />}
        <div>
          <h3 className="text-sm font-bold text-gray-800">{title}</h3>
          {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
        </div>
      </div>
      <div className="divide-y divide-gray-50">{children}</div>
    </div>
  );
}

function Row({ left, right }) {
  return (
    <div className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50/60 transition-colors">
      <div className="flex-1 min-w-0 text-sm">{left}</div>
      <div className="flex items-center gap-2 ml-4 flex-shrink-0">{right}</div>
    </div>
  );
}

function Chip({ label, color = 'indigo' }) {
  const c = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    teal:   'bg-teal-50 text-teal-600 border-teal-100',
  };
  return (
    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${c[color]}`}>{label}</span>
  );
}

function Empty({ text }) {
  return <p className="px-5 py-8 text-sm text-gray-400 text-center">{text}</p>;
}

function AnnouncementList({ items }) {
  if (!items?.length) return null;
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
        <TrendingUp size={15} className="text-indigo-500" />
        <h3 className="text-sm font-bold text-gray-800">ประกาศล่าสุด</h3>
      </div>
      <div className="divide-y divide-gray-50">
        {items.map(a => (
          <div key={a.id} className="px-5 py-3.5 hover:bg-gray-50/60 transition-colors">
            <div className="flex items-center gap-2 mb-0.5">
              {a.isPinned && (
                <span className="text-[10px] bg-red-50 text-red-500 px-2 py-0.5 rounded-full border border-red-100 font-semibold">
                  ปักหมุด
                </span>
              )}
              <p className="text-sm font-medium text-gray-800">{a.title}</p>
            </div>
            <p className="text-xs text-gray-400">
              {a.author.firstName} {a.author.lastName} · {new Date(a.createdAt).toLocaleDateString('th-TH')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
