import { useState, useEffect } from 'react';
import { Save, CheckCircle } from 'lucide-react';
import Layout from '../components/Layout';
import { Card, Table, Thead, Th, Td, Btn } from '../components/ui';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';

const GRADE_STYLE = {
  A:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  'B+':'bg-blue-50 text-blue-700 border-blue-200',
  B:   'bg-blue-50 text-blue-600 border-blue-200',
  'C+':'bg-amber-50 text-amber-700 border-amber-200',
  C:   'bg-amber-50 text-amber-600 border-amber-200',
  'D+':'bg-orange-50 text-orange-700 border-orange-200',
  D:   'bg-orange-50 text-orange-600 border-orange-200',
  F:   'bg-red-50 text-red-700 border-red-200',
};

function GradeBadge({ grade }) {
  if (!grade) return <span className="text-gray-200 text-sm">—</span>;
  return (
    <span className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${GRADE_STYLE[grade] || 'bg-gray-50 text-gray-400 border-gray-200'}`}>
      {grade}
    </span>
  );
}

function ScoreInput({ value, onChange }) {
  return (
    <input type="number" min="0" max="100" step="0.5" value={value} onChange={onChange}
      className="w-16 text-center rounded-xl border border-gray-200 bg-gray-50 px-2 py-1.5 text-sm text-gray-800
        focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition-all" />
  );
}

function calcGrade(total) {
  if (total === null) return null;
  if (total >= 80) return 'A';
  if (total >= 75) return 'B+';
  if (total >= 70) return 'B';
  if (total >= 65) return 'C+';
  if (total >= 60) return 'C';
  if (total >= 55) return 'D+';
  if (total >= 50) return 'D';
  return 'F';
}

export default function Grades() {
  const { user } = useAuth();
  const isTeacherOrAdmin = ['ADMIN', 'TEACHER'].includes(user.role);
  const [teacherSubjects, setTeacherSubjects] = useState([]);
  const [selected, setSelected] = useState(null);
  const [rows, setRows]         = useState([]);
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);

  useEffect(() => {
    if (isTeacherOrAdmin) {
      api.get('/subjects').then(r => {
        const ts = r.data.flatMap(s => s.teacherSubjects
          .filter(ts => user.role === 'ADMIN' || ts.teacher?.id === user.id)
          .map(ts => ({ ...ts, subjectName: s.name, subjectCode: s.code }))
        );
        setTeacherSubjects(ts);
      });
    } else {
      if (user.role === 'STUDENT') {
        api.get(`/grades/student/${user.id}`).then(r => setRows(r.data));
      }
    }
  }, []);

  const loadGrades = async (ts) => {
    setSelected(ts);
    const r = await api.get(`/grades?teacherSubjectId=${ts.id}`);
    setRows(r.data.map(e => ({
      enrollmentId: e.id,
      student: e.student,
      activityScore: e.grade?.activityScore ?? '',
      midtermScore:  e.grade?.midtermScore  ?? '',
      finalScore:    e.grade?.finalScore    ?? '',
      totalScore:    e.grade?.totalScore    ?? null,
      grade:         e.grade?.grade         ?? null,
    })));
    setSaved(false);
  };

  const updateScore = (enrollmentId, field, value) => {
    setRows(prev => prev.map(r => {
      if (r.enrollmentId !== enrollmentId) return r;
      const updated = { ...r, [field]: value };
      const a = parseFloat(updated.activityScore || 0);
      const m = parseFloat(updated.midtermScore  || 0);
      const f = parseFloat(updated.finalScore    || 0);
      const hasAny = updated.activityScore !== '' || updated.midtermScore !== '' || updated.finalScore !== '';
      const total = hasAny ? Math.round((a * 0.2 + m * 0.4 + f * 0.4) * 100) / 100 : null;
      return { ...updated, totalScore: total, grade: calcGrade(total) };
    }));
    setSaved(false);
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      await api.post('/grades/batch', {
        records: rows.map(r => ({
          enrollmentId: r.enrollmentId,
          activityScore: r.activityScore !== '' ? parseFloat(r.activityScore) : null,
          midtermScore:  r.midtermScore  !== '' ? parseFloat(r.midtermScore)  : null,
          finalScore:    r.finalScore    !== '' ? parseFloat(r.finalScore)    : null,
        })),
      });
      setSaved(true);
    } finally { setSaving(false); }
  };

  // ── Student / Parent view ────────────────────────────────────
  if (!isTeacherOrAdmin) {
    return (
      <Layout>
        <div className="p-8 max-w-3xl">
          <div className="mb-6">
            <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">ผลการเรียน</p>
            <h1 className="text-2xl font-bold text-gray-900">คะแนน / เกรด</h1>
          </div>
          <Card>
            <Table>
              <Thead>
                <tr>
                  <Th>วิชา</Th>
                  <Th center>เก็บ (20%)</Th><Th center>กลางภาค (40%)</Th><Th center>ปลายภาค (40%)</Th>
                  <Th center>รวม</Th><Th center>เกรด</Th>
                </tr>
              </Thead>
              <tbody className="divide-y divide-gray-50">
                {rows.map(e => (
                  <tr key={e.id} className="hover:bg-gray-50/60 transition-colors">
                    <Td>
                      <p className="font-medium text-gray-800 text-sm">{e.teacherSubject?.subject?.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{e.teacherSubject?.term?.academicYear?.name} ภาค {e.teacherSubject?.term?.termNumber}</p>
                    </Td>
                    <Td center><span className="text-gray-600">{e.grade?.activityScore ?? '—'}</span></Td>
                    <Td center><span className="text-gray-600">{e.grade?.midtermScore  ?? '—'}</span></Td>
                    <Td center><span className="text-gray-600">{e.grade?.finalScore    ?? '—'}</span></Td>
                    <Td center><span className="font-semibold text-gray-800">{e.grade?.totalScore ?? '—'}</span></Td>
                    <Td center><GradeBadge grade={e.grade?.grade} /></Td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-gray-400 text-sm py-10">ยังไม่มีข้อมูลเกรด</td></tr>
                )}
              </tbody>
            </Table>
          </Card>
        </div>
      </Layout>
    );
  }

  // ── Teacher / Admin view ─────────────────────────────────────
  return (
    <Layout>
      <div className="p-8 flex gap-6 max-w-6xl">

        {/* Left panel */}
        <div className="w-60 shrink-0">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">วิชาเรียน</p>
          <div className="space-y-1.5">
            {teacherSubjects.map(ts => (
              <button key={ts.id} onClick={() => loadGrades(ts)}
                className={`w-full text-left px-3.5 py-3 rounded-xl text-sm border transition-all ${
                  selected?.id === ts.id
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                    : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-gray-600'
                }`}>
                <p className="font-semibold text-[13px]">{ts.subjectName}</p>
                <p className="text-xs text-gray-400 mt-0.5">{ts.classroom?.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1">
          {selected ? (
            <>
              <div className="flex items-start justify-between mb-5">
                <div>
                  <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">กรอกคะแนน</p>
                  <h2 className="text-xl font-bold text-gray-900">{selected.subjectName}</h2>
                  <p className="text-sm text-gray-400 mt-0.5">{selected.classroom?.name} · เก็บ 20% · กลางภาค 40% · ปลายภาค 40%</p>
                </div>
                <div className="flex items-center gap-3">
                  {saved && (
                    <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                      <CheckCircle size={13} /> บันทึกแล้ว
                    </span>
                  )}
                  <Btn onClick={saveAll} disabled={saving}>
                    <Save size={13} />
                    {saving ? 'กำลังบันทึก...' : 'บันทึกคะแนน'}
                  </Btn>
                </div>
              </div>

              <Card>
                <Table>
                  <Thead>
                    <tr>
                      <Th>#</Th><Th>นักเรียน</Th>
                      <Th center>เก็บ</Th><Th center>กลางภาค</Th><Th center>ปลายภาค</Th>
                      <Th center>รวม</Th><Th center>เกรด</Th>
                    </tr>
                  </Thead>
                  <tbody className="divide-y divide-gray-50">
                    {rows.map((r, i) => (
                      <tr key={r.enrollmentId} className="hover:bg-gray-50/60 transition-colors">
                        <Td><span className="text-gray-300 text-xs">{i + 1}</span></Td>
                        <Td>
                          <p className="font-medium text-gray-800 text-sm">{r.student.firstName} {r.student.lastName}</p>
                          {r.student.studentCode && <p className="text-xs text-gray-400 font-mono">{r.student.studentCode}</p>}
                        </Td>
                        {['activityScore','midtermScore','finalScore'].map(field => (
                          <Td key={field} center>
                            <ScoreInput value={r[field]} onChange={e => updateScore(r.enrollmentId, field, e.target.value)} />
                          </Td>
                        ))}
                        <Td center>
                          {r.totalScore != null
                            ? <span className="font-bold text-gray-800">{r.totalScore}</span>
                            : <span className="text-gray-300">—</span>}
                        </Td>
                        <Td center><GradeBadge grade={r.grade} /></Td>
                      </tr>
                    ))}
                    {rows.length === 0 && (
                      <tr><td colSpan={7} className="text-center text-gray-400 text-sm py-10">ยังไม่มีนักเรียนลงทะเบียน</td></tr>
                    )}
                  </tbody>
                </Table>
              </Card>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center py-20">
              <p className="text-sm text-gray-400">เลือกวิชาทางซ้ายเพื่อกรอกคะแนน</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
