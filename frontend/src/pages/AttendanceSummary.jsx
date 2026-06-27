import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, Table, Thead, Th, Td } from '../components/ui';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';

export default function AttendanceSummary() {
  const { user } = useAuth();
  const [teacherSubjects, setTeacherSubjects] = useState([]);
  const [selected, setSelected]               = useState(null);
  const [summary, setSummary]                 = useState([]);
  const [loading, setLoading]                 = useState(false);

  useEffect(() => {
    api.get('/subjects').then(r => {
      const ts = r.data.flatMap(s => s.teacherSubjects
        .filter(ts => user.role === 'ADMIN' || ts.teacher?.id === user.id)
        .map(ts => ({ ...ts, subjectName: s.name }))
      );
      setTeacherSubjects(ts);
    });
  }, []);

  const load = async (ts) => {
    setSelected(ts); setLoading(true);
    try {
      const r = await api.get(`/reports/attendance-summary?teacherSubjectId=${ts.id}`);
      setSummary(r.data);
    } finally { setLoading(false); }
  };

  const barColor = (pct) => pct >= 80 ? 'bg-emerald-400' : pct >= 60 ? 'bg-amber-400' : 'bg-red-400';

  return (
    <Layout>
      <div className="p-8 flex gap-6 max-w-5xl">

        {/* Left panel */}
        <div className="w-60 shrink-0">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">วิชาเรียน</p>
          <div className="space-y-1.5">
            {teacherSubjects.map(ts => (
              <button key={ts.id} onClick={() => load(ts)}
                className={`w-full text-left px-3.5 py-3 rounded-xl text-sm border transition-all ${
                  selected?.id === ts.id
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                    : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-gray-600'
                }`}>
                <p className="font-semibold text-[13px]">{ts.subjectName}</p>
                <p className="text-xs text-gray-400 mt-0.5">{ts.classroom?.name}</p>
              </button>
            ))}
            {teacherSubjects.length === 0 && <p className="text-xs text-gray-400">ไม่มีวิชา</p>}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1">
          {selected && !loading && (
            <>
              <div className="mb-5">
                <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">สรุปการเข้าเรียน</p>
                <h2 className="text-xl font-bold text-gray-900">{selected.subjectName}</h2>
                <p className="text-sm text-gray-400 mt-0.5">{selected.classroom?.name} · {summary.length} คน</p>
              </div>

              <div className="flex gap-4 text-xs text-gray-400 mb-4">
                {[['bg-emerald-400','มา/สาย ≥ 80%'],['bg-amber-400','60–79%'],['bg-red-400','< 60%']].map(([c,l]) => (
                  <span key={l} className="flex items-center gap-1.5"><span className={`w-2.5 h-2.5 rounded-full ${c}`} />{l}</span>
                ))}
              </div>

              <Card>
                <Table>
                  <Thead>
                    <tr>
                      <Th>#</Th><Th>นักเรียน</Th>
                      <Th center>มา</Th><Th center>ขาด</Th><Th center>ลา</Th><Th center>สาย</Th><Th center>รวม</Th>
                      <Th>% เข้าเรียน</Th>
                    </tr>
                  </Thead>
                  <tbody className="divide-y divide-gray-50">
                    {summary.map((s, i) => (
                      <tr key={s.enrollmentId} className="hover:bg-gray-50/60 transition-colors">
                        <Td><span className="text-gray-300 text-xs">{i + 1}</span></Td>
                        <Td>
                          <p className="font-medium text-gray-800 text-sm">{s.student.firstName} {s.student.lastName}</p>
                          {s.student.studentCode && <p className="text-xs text-gray-400 font-mono">{s.student.studentCode}</p>}
                        </Td>
                        <Td center><span className="text-emerald-600 font-medium">{s.PRESENT}</span></Td>
                        <Td center><span className="text-red-500 font-medium">{s.ABSENT}</span></Td>
                        <Td center><span className="text-amber-600 font-medium">{s.LEAVE}</span></Td>
                        <Td center><span className="text-orange-500 font-medium">{s.LATE}</span></Td>
                        <Td center><span className="text-gray-500">{s.total}</span></Td>
                        <Td>
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                              <div className={`h-2 rounded-full transition-all ${barColor(s.attendPct)}`} style={{ width: `${s.attendPct}%` }} />
                            </div>
                            <span className="text-xs font-semibold text-gray-600 w-9 text-right">{s.attendPct}%</span>
                          </div>
                        </Td>
                      </tr>
                    ))}
                    {summary.length === 0 && (
                      <tr><td colSpan={8} className="text-center text-gray-400 text-sm py-10">ยังไม่มีข้อมูลการเข้าเรียน</td></tr>
                    )}
                  </tbody>
                </Table>
              </Card>
            </>
          )}
          {loading && (
            <div className="flex items-center justify-center py-20 gap-3 text-gray-400 text-sm">
              <span className="w-4 h-4 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
              กำลังโหลด...
            </div>
          )}
          {!selected && !loading && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center py-20">
              <p className="text-sm text-gray-400">เลือกวิชาทางซ้ายเพื่อดูสรุป</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
