import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Layout from '../../components/Layout';
import { Btn, Card, Table, Thead, Th, Td, Modal, ErrBox, ModalFooter } from '../../components/ui';
import api from '../../lib/axios';

export default function Enrollments() {
  const [teacherSubjects, setTeacherSubjects] = useState([]);
  const [selected, setSelected]               = useState(null);
  const [enrollments, setEnrollments]         = useState([]);
  const [students, setStudents]               = useState([]);
  const [showModal, setShowModal]             = useState(false);
  const [chosenStudents, setChosenStudents]   = useState([]);
  const [search, setSearch]                   = useState('');
  const [error, setError]                     = useState('');
  const [saving, setSaving]                   = useState(false);

  useEffect(() => {
    api.get('/subjects').then(r => {
      setTeacherSubjects(r.data.flatMap(s => s.teacherSubjects.map(ts => ({
        ...ts, subjectName: s.name, subjectCode: s.code,
      }))));
    });
    api.get('/users?role=STUDENT').then(r => setStudents(r.data));
  }, []);

  const selectTS = async (ts) => {
    setSelected(ts);
    const r = await api.get(`/enrollments?teacherSubjectId=${ts.id}`);
    setEnrollments(r.data);
  };

  const openAssign = () => { setChosenStudents([]); setSearch(''); setError(''); setShowModal(true); };

  const toggleStudent = (id) => setChosenStudents(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const saveEnrollments = async () => {
    if (!chosenStudents.length) return;
    setSaving(true); setError('');
    try {
      await api.post('/enrollments/batch', { teacherSubjectId: selected.id, studentIds: chosenStudents });
      setShowModal(false);
      const r = await api.get(`/enrollments?teacherSubjectId=${selected.id}`);
      setEnrollments(r.data);
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };

  const removeEnrollment = async (id) => {
    if (!confirm('ยกเลิกการลงทะเบียนนักเรียนคนนี้?')) return;
    await api.delete(`/enrollments/${id}`);
    const r = await api.get(`/enrollments?teacherSubjectId=${selected.id}`);
    setEnrollments(r.data);
  };

  const enrolledIds = enrollments.map(e => e.studentId);
  const availableStudents = students.filter(s => {
    if (enrolledIds.includes(s.id)) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return `${s.firstName} ${s.lastName} ${s.studentCode || ''}`.toLowerCase().includes(q);
  });

  return (
    <Layout>
      <div className="p-8 flex gap-6 max-w-5xl">

        {/* Left panel */}
        <div className="w-64 shrink-0">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">วิชาเรียน</p>
          <div className="space-y-1.5">
            {teacherSubjects.map(ts => (
              <button key={ts.id} onClick={() => selectTS(ts)}
                className={`w-full text-left px-3.5 py-3 rounded-xl text-sm border transition-all ${
                  selected?.id === ts.id
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                    : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-gray-600'
                }`}>
                <p className="font-semibold text-[13px]">{ts.subjectName}</p>
                <p className="text-xs text-gray-400 mt-0.5">{ts.classroom?.name} · {ts.teacher?.firstName} {ts.teacher?.lastName}</p>
              </button>
            ))}
            {teacherSubjects.length === 0 && (
              <p className="text-xs text-gray-400 leading-relaxed">ยังไม่มีวิชา — ไปกำหนดครูประจำวิชาก่อน</p>
            )}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1">
          {selected ? (
            <>
              <div className="flex items-start justify-between mb-5">
                <div>
                  <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">รายชื่อนักเรียน</p>
                  <h2 className="text-xl font-bold text-gray-900">{selected.subjectName}</h2>
                  <p className="text-sm text-gray-400 mt-0.5">{selected.classroom?.name} · {enrollments.length} คน</p>
                </div>
                <Btn onClick={openAssign} disabled={!availableStudents.length && !search}>
                  <Plus size={13} /> เพิ่มนักเรียน
                </Btn>
              </div>

              <Card>
                <Table>
                  <Thead>
                    <tr>
                      <Th>#</Th><Th>ชื่อ-นามสกุล</Th><Th>รหัส</Th><Th>วันที่ลงทะเบียน</Th><Th></Th>
                    </tr>
                  </Thead>
                  <tbody className="divide-y divide-gray-50">
                    {enrollments.map((e, i) => (
                      <tr key={e.id} className="hover:bg-gray-50/60 transition-colors">
                        <Td><span className="text-gray-300 text-xs">{i + 1}</span></Td>
                        <Td>
                          <p className="font-medium text-gray-800 text-sm">{e.student.firstName} {e.student.lastName}</p>
                        </Td>
                        <Td><span className="text-xs text-gray-400 font-mono">{e.student.studentCode || '—'}</span></Td>
                        <Td><span className="text-xs text-gray-400">{new Date(e.enrolledAt).toLocaleDateString('th-TH')}</span></Td>
                        <Td>
                          <div className="flex justify-end">
                            <Btn variant="danger" size="sm" onClick={() => removeEnrollment(e.id)}>ลบ</Btn>
                          </div>
                        </Td>
                      </tr>
                    ))}
                    {enrollments.length === 0 && (
                      <tr><td colSpan={5} className="text-center text-gray-400 text-sm py-10">ยังไม่มีนักเรียนลงทะเบียน</td></tr>
                    )}
                  </tbody>
                </Table>
              </Card>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-20">
              <p className="text-sm text-gray-400">เลือกวิชาทางซ้ายเพื่อดูรายชื่อ</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title="เพิ่มนักเรียน" onClose={() => setShowModal(false)}>
          <p className="text-sm text-gray-400 mb-3">{selected?.subjectName} — เลือกได้หลายคน</p>
          <ErrBox msg={error} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ค้นหาชื่อ หรือรหัส..."
            className="w-full mb-3 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-800
              focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all" />
          <div className="max-h-64 overflow-y-auto space-y-1 mb-4 -mx-1 px-1">
            {availableStudents.map(s => (
              <label key={s.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                <input type="checkbox" checked={chosenStudents.includes(s.id)} onChange={() => toggleStudent(s.id)}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <span className="text-sm text-gray-700">{s.firstName} {s.lastName}</span>
                {s.studentCode && <span className="text-xs text-gray-400 font-mono ml-auto">({s.studentCode})</span>}
              </label>
            ))}
            {availableStudents.length === 0 && (
              <p className="text-center text-sm text-gray-400 py-6">ไม่พบนักเรียน</p>
            )}
          </div>
          <div className="flex justify-between items-center pt-3 border-t border-gray-100">
            <span className="text-sm text-gray-400">เลือก <span className="font-semibold text-gray-700">{chosenStudents.length}</span> คน</span>
            <div className="flex gap-2">
              <Btn variant="ghost" onClick={() => setShowModal(false)}>ยกเลิก</Btn>
              <Btn onClick={saveEnrollments} disabled={saving || !chosenStudents.length}>
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </Btn>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
