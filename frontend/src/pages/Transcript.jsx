import { useState, useEffect, useRef } from 'react';
import { Printer } from 'lucide-react';
import Layout from '../components/Layout';
import { Card, Btn, Field, Select } from '../components/ui';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';

const GRADE_COLOR = {
  A: 'text-emerald-700 font-bold', 'B+': 'text-blue-700 font-bold', B: 'text-blue-600',
  'C+': 'text-amber-700', C: 'text-amber-600', 'D+': 'text-orange-600',
  D: 'text-orange-700', F: 'text-red-600 font-bold',
};

export default function Transcript() {
  const { user } = useAuth();
  const isAdminOrTeacher = ['ADMIN', 'TEACHER'].includes(user.role);
  const [students, setStudents] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [data, setData] = useState(null);
  const printRef = useRef();

  useEffect(() => {
    if (isAdminOrTeacher) {
      api.get('/users?role=STUDENT').then(r => setStudents(r.data));
    } else if (user.role === 'STUDENT') {
      loadTranscript(user.id);
    } else if (user.role === 'PARENT') {
      api.get('/reports/dashboard').then(r => {
        setStudents(r.data.children?.map(c => c.student) || []);
      });
    }
  }, []);

  const loadTranscript = async (id) => {
    setSelectedId(id);
    const r = await api.get(`/reports/transcript/${id}`);
    setData(r.data);
  };

  const handlePrint = () => {
    const content = printRef.current.innerHTML;
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head><title>Transcript</title>
      <style>
        body { font-family: 'Sarabun', sans-serif; padding: 32px; font-size: 13px; color: #111; }
        h1 { font-size: 18px; margin-bottom: 4px; }
        h2 { font-size: 14px; margin: 16px 0 8px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { border: 1px solid #ddd; padding: 6px 10px; text-align: left; font-size: 12px; }
        th { background: #f5f5f5; }
        .grade-A { color: #16a34a; font-weight: bold; }
        .grade-F { color: #dc2626; font-weight: bold; }
        @media print { body { padding: 16px; } }
      </style></head>
      <body>${content}</body></html>
    `);
    win.document.close();
    win.print();
  };

  const grouped = data ? data.enrollments.reduce((acc, e) => {
    const key = `${e.teacherSubject.term.academicYear.name} ภาคเรียนที่ ${e.teacherSubject.term.termNumber}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(e);
    return acc;
  }, {}) : {};

  return (
    <Layout>
      <div className="p-8 max-w-4xl">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">ผลการเรียน</p>
            <h1 className="text-2xl font-bold text-gray-900">รายงานผลการเรียน (Transcript)</h1>
          </div>
          {data && (
            <Btn onClick={handlePrint}>
              <Printer size={13} /> พิมพ์ / PDF
            </Btn>
          )}
        </div>

        {/* Student selector */}
        {isAdminOrTeacher && (
          <div className="mb-6">
            <Field label="เลือกนักเรียน">
              <Select value={selectedId} onChange={e => e.target.value && loadTranscript(parseInt(e.target.value))}>
                <option value="">-- เลือกนักเรียน --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName}{s.studentCode ? ` (${s.studentCode})` : ''}</option>
                ))}
              </Select>
            </Field>
          </div>
        )}

        {user.role === 'PARENT' && students.length > 0 && !data && (
          <div className="flex gap-2 mb-6 flex-wrap">
            {students.map(s => (
              <button key={s.id} onClick={() => loadTranscript(s.id)}
                className="px-4 py-2 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition-all">
                {s.firstName} {s.lastName}
              </button>
            ))}
          </div>
        )}

        {data && (
          <Card className="p-6">
            <div ref={printRef}>
              {/* Student header */}
              <div className="pb-4 mb-5 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">{data.firstName} {data.lastName}</h2>
                <div className="flex flex-wrap gap-4 text-sm text-gray-400 mt-1.5">
                  {data.studentCode && <span>รหัสนักเรียน: <span className="font-mono text-gray-600">{data.studentCode}</span></span>}
                  <span>อีเมล: {data.email}</span>
                  {data.studentRooms[0] && (
                    <span>ห้อง: {data.studentRooms[0].classroom.name} ({data.studentRooms[0].academicYear.name})</span>
                  )}
                </div>
              </div>

              {/* Grades by term */}
              {Object.entries(grouped).map(([termLabel, enrollments]) => {
                const totalCredits = enrollments.reduce((s, e) => s + (e.teacherSubject.subject.credits || 0), 0);
                const gradedEnroll = enrollments.filter(e => e.grade?.totalScore != null);
                const gpa = gradedEnroll.length
                  ? (gradedEnroll.reduce((s, e) => s + e.grade.totalScore, 0) / gradedEnroll.length).toFixed(2)
                  : null;

                return (
                  <div key={termLabel} className="mb-6">
                    <h3 className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-3">{termLabel}</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-50 text-gray-400 text-[11px] uppercase tracking-wider">
                            <th className="px-3 py-2.5 text-left rounded-l-lg">รหัส</th>
                            <th className="px-3 py-2.5 text-left">วิชา</th>
                            <th className="px-3 py-2.5 text-center">หน่วยกิต</th>
                            <th className="px-3 py-2.5 text-center">เก็บ</th>
                            <th className="px-3 py-2.5 text-center">กลางภาค</th>
                            <th className="px-3 py-2.5 text-center">ปลายภาค</th>
                            <th className="px-3 py-2.5 text-center">รวม</th>
                            <th className="px-3 py-2.5 text-center">เกรด</th>
                            <th className="px-3 py-2.5 text-center rounded-r-lg">มา/ขาด</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {enrollments.map(e => {
                            const present = (e.attendSummary?.PRESENT || 0) + (e.attendSummary?.LATE || 0);
                            const total = e.attendSummary?.total || 0;
                            return (
                              <tr key={e.id} className="hover:bg-gray-50/60 transition-colors">
                                <td className="px-3 py-2.5 text-gray-400 font-mono text-xs">{e.teacherSubject.subject.code}</td>
                                <td className="px-3 py-2.5 font-medium text-gray-800">{e.teacherSubject.subject.name}</td>
                                <td className="px-3 py-2.5 text-center text-gray-400">{e.teacherSubject.subject.credits}</td>
                                <td className="px-3 py-2.5 text-center text-gray-500">{e.grade?.activityScore ?? '—'}</td>
                                <td className="px-3 py-2.5 text-center text-gray-500">{e.grade?.midtermScore ?? '—'}</td>
                                <td className="px-3 py-2.5 text-center text-gray-500">{e.grade?.finalScore ?? '—'}</td>
                                <td className="px-3 py-2.5 text-center font-semibold text-gray-700">{e.grade?.totalScore ?? '—'}</td>
                                <td className={`px-3 py-2.5 text-center text-base ${GRADE_COLOR[e.grade?.grade] || 'text-gray-200'}`}>
                                  {e.grade?.grade ?? '—'}
                                </td>
                                <td className="px-3 py-2.5 text-center text-xs text-gray-400">
                                  {total > 0 ? `${present}/${total}` : '—'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot>
                          <tr className="bg-gray-50 text-xs text-gray-500 font-semibold">
                            <td colSpan={2} className="px-3 py-2 rounded-l-lg">รวม</td>
                            <td className="px-3 py-2 text-center">{totalCredits}</td>
                            <td colSpan={4} />
                            <td className="px-3 py-2 text-center">{gpa ? `เฉลี่ย ${gpa}` : '—'}</td>
                            <td className="rounded-r-lg" />
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                );
              })}

              {Object.keys(grouped).length === 0 && (
                <p className="text-gray-400 text-sm text-center py-10">ยังไม่มีข้อมูลผลการเรียน</p>
              )}
            </div>
          </Card>
        )}

        {!data && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-20">
            <p className="text-sm text-gray-400">
              {isAdminOrTeacher ? 'เลือกนักเรียนเพื่อดูผลการเรียน' : 'กำลังโหลด...'}
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
