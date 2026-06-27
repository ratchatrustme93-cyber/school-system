import { useState, useEffect } from 'react';
import { Save, CheckCircle } from 'lucide-react';
import Layout from '../components/Layout';
import { PageHeader, Card, Table, Thead, Th, Td, Btn, Select, Field } from '../components/ui';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTS = [
  { value: 'PRESENT', label: 'มา',  active: 'bg-emerald-500 text-white border-emerald-500', idle: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'ABSENT',  label: 'ขาด', active: 'bg-red-500 text-white border-red-500',         idle: 'bg-red-50 text-red-500 border-red-200' },
  { value: 'LEAVE',   label: 'ลา',  active: 'bg-amber-500 text-white border-amber-500',      idle: 'bg-amber-50 text-amber-600 border-amber-200' },
  { value: 'LATE',    label: 'สาย', active: 'bg-orange-500 text-white border-orange-500',    idle: 'bg-orange-50 text-orange-600 border-orange-200' },
];

export default function Attendance() {
  const { user } = useAuth();
  const [teacherSubjects, setTeacherSubjects] = useState([]);
  const [selectedTsId, setSelectedTsId]       = useState('');
  const [date, setDate]                        = useState(new Date().toISOString().slice(0, 10));
  const [records, setRecords]                  = useState([]);
  const [saving, setSaving]                    = useState(false);
  const [saved, setSaved]                      = useState(false);

  useEffect(() => {
    api.get('/subjects').then(r => {
      const ts = r.data.flatMap(s => s.teacherSubjects
        .filter(ts => user.role === 'ADMIN' || ts.teacher?.id === user.id)
        .map(ts => ({ ...ts, subjectName: s.name }))
      );
      setTeacherSubjects(ts);
    });
  }, []);

  const loadAttendance = async (tsId, d) => {
    if (!tsId) return;
    const r = await api.get(`/attendance?teacherSubjectId=${tsId}&date=${d}`);
    setRecords(r.data.map(item => ({
      enrollmentId: item.enrollmentId,
      student: item.student,
      status: item.attendance?.status || 'PRESENT',
      note: item.attendance?.note || '',
    })));
    setSaved(false);
  };

  const handleTsChange  = (id) => { setSelectedTsId(id); loadAttendance(id, date); };
  const handleDateChange = (d) => { setDate(d); loadAttendance(selectedTsId, d); };
  const setStatus = (enrollmentId, status) => { setRecords(prev => prev.map(r => r.enrollmentId === enrollmentId ? { ...r, status } : r)); setSaved(false); };
  const markAll   = (status) => { setRecords(prev => prev.map(r => ({ ...r, status }))); setSaved(false); };
  const countBy   = (status) => records.filter(r => r.status === status).length;

  const saveAll = async () => {
    setSaving(true);
    try {
      await api.post('/attendance/batch', {
        records: records.map(r => ({ enrollmentId: r.enrollmentId, date, status: r.status, note: r.note })),
      });
      setSaved(true);
    } finally { setSaving(false); }
  };

  return (
    <Layout>
      <div className="p-8 max-w-4xl">
        <PageHeader title="บันทึกการเข้าเรียน" subtitle="เช็คชื่อรายวิชา" />

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <Field label="วิชา">
              <Select value={selectedTsId} onChange={e => handleTsChange(e.target.value)}>
                <option value="">-- เลือกวิชา --</option>
                {teacherSubjects.map(ts => (
                  <option key={ts.id} value={ts.id}>{ts.subjectName} · {ts.classroom?.name}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div>
            <Field label="วันที่">
              <input type="date" value={date} onChange={e => handleDateChange(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all" />
            </Field>
          </div>
        </div>

        {records.length > 0 && (
          <>
            {/* Quick mark */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mr-1">เช็คทุกคนว่า:</span>
              {STATUS_OPTS.map(opt => (
                <button key={opt.value} onClick={() => markAll(opt.value)}
                  className={`text-xs px-3 py-1.5 rounded-xl border font-semibold transition-all hover:shadow-sm ${opt.idle}`}>
                  {opt.label}ทุกคน
                </button>
              ))}
            </div>

            <Card className="mb-5">
              <Table>
                <Thead>
                  <tr><Th>#</Th><Th>นักเรียน</Th><Th>สถานะ</Th><Th>หมายเหตุ</Th></tr>
                </Thead>
                <tbody className="divide-y divide-gray-50">
                  {records.map((r, i) => (
                    <tr key={r.enrollmentId} className="hover:bg-gray-50/60 transition-colors">
                      <Td><span className="text-gray-300 text-xs">{i + 1}</span></Td>
                      <Td>
                        <p className="font-medium text-gray-800 text-sm">{r.student.firstName} {r.student.lastName}</p>
                        {r.student.studentCode && <p className="text-xs text-gray-400 font-mono mt-0.5">{r.student.studentCode}</p>}
                      </Td>
                      <Td>
                        <div className="flex gap-1.5">
                          {STATUS_OPTS.map(opt => (
                            <button key={opt.value} onClick={() => setStatus(r.enrollmentId, opt.value)}
                              className={`text-xs px-2.5 py-1 rounded-xl border font-semibold transition-all ${r.status === opt.value ? opt.active : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'}`}>
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </Td>
                      <Td>
                        <input value={r.note}
                          onChange={e => setRecords(prev => prev.map(x => x.enrollmentId === r.enrollmentId ? { ...x, note: e.target.value } : x))}
                          placeholder="หมายเหตุ"
                          className="border border-gray-200 rounded-xl px-3 py-1.5 text-xs w-36 bg-gray-50 focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 text-gray-600 placeholder-gray-300 transition-all" />
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>

            <div className="flex items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                {STATUS_OPTS.map(opt => countBy(opt.value) > 0 && (
                  <span key={opt.value} className={`text-[11px] px-2.5 py-1 rounded-xl border font-semibold ${opt.idle}`}>
                    {opt.label} {countBy(opt.value)} คน
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-3">
                {saved && (
                  <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                    <CheckCircle size={13} /> บันทึกแล้ว
                  </span>
                )}
                <Btn onClick={saveAll} disabled={saving}>
                  <Save size={13} />
                  {saving ? 'กำลังบันทึก...' : 'บันทึกการเข้าเรียน'}
                </Btn>
              </div>
            </div>
          </>
        )}

        {selectedTsId && records.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center py-16">
            <p className="text-sm text-gray-400">ยังไม่มีนักเรียนลงทะเบียนในวิชานี้</p>
          </div>
        )}
        {!selectedTsId && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center py-16">
            <p className="text-sm text-gray-400">เลือกวิชาและวันที่เพื่อเริ่มเช็คชื่อ</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
