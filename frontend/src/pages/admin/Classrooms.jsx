import { useState, useEffect } from 'react';
import { Plus, UserCheck } from 'lucide-react';
import Layout from '../../components/Layout';
import { PageHeader, Card, Btn, Modal, Field, Input, ErrBox, ModalFooter, EmptyState, SearchInput } from '../../components/ui';
import { TomSelectSingle } from '../../components/TomSelect';
import api from '../../lib/axios';

const emptyForm = { name: '', level: '', room: '', homeroomTeacherId: '' };

export default function Classrooms() {
  const [classrooms, setClassrooms] = useState([]);
  const [students, setStudents]     = useState([]);
  const [teachers, setTeachers]     = useState([]);
  const [years, setYears]           = useState([]);
  const [search, setSearch]         = useState('');
  const [showModal, setShowModal]         = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [editRoom, setEditRoom]     = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [form, setForm]             = useState(emptyForm);
  const [assignForm, setAssignForm] = useState({ studentId: '', academicYearId: '' });
  const [error, setError]           = useState('');
  const [saving, setSaving]         = useState(false);

  const fetchAll = async () => {
    const [rRooms, rStudents, rTeachers, rYears] = await Promise.all([
      api.get('/classrooms'),
      api.get('/users?role=STUDENT'),
      api.get('/users?role=TEACHER'),
      api.get('/academic-years'),
    ]);
    setClassrooms(rRooms.data);
    setStudents(rStudents.data);
    setTeachers(rTeachers.data);
    setYears(rYears.data);
  };
  useEffect(() => { fetchAll(); }, []);

  const openCreate = () => { setEditRoom(null); setForm(emptyForm); setError(''); setShowModal(true); };
  const openEdit   = (r) => {
    setEditRoom(r);
    setForm({ name: r.name, level: r.level, room: r.room || '', homeroomTeacherId: r.homeroomTeacherId ? String(r.homeroomTeacherId) : '' });
    setError(''); setShowModal(true);
  };
  const openAssign = (r) => {
    setSelectedRoom(r);
    const activeYear = years.find(y => y.isActive);
    setAssignForm({ studentId: '', academicYearId: activeYear ? String(activeYear.id) : '' });
    setError(''); setShowAssignModal(true);
  };

  const saveRoom = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form, homeroomTeacherId: form.homeroomTeacherId || null };
      if (editRoom) await api.put(`/classrooms/${editRoom.id}`, payload);
      else await api.post('/classrooms', payload);
      setShowModal(false); fetchAll();
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };

  const saveAssign = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await api.post(`/classrooms/${selectedRoom.id}/students`, {
        studentId: parseInt(assignForm.studentId),
        academicYearId: parseInt(assignForm.academicYearId),
      });
      setShowAssignModal(false); fetchAll();
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };

  const removeStudent = async (linkId) => {
    if (!confirm('นำนักเรียนออกจากห้องนี้?')) return;
    await api.delete(`/classrooms/students/${linkId}`); fetchAll();
  };

  const deleteRoom = async (id) => {
    if (!confirm('ลบห้องเรียนนี้?')) return;
    await api.delete(`/classrooms/${id}`); fetchAll();
  };

  const teacherOptions = teachers.map(t => ({ value: t.id, label: `${t.firstName} ${t.lastName}` }));
  const studentOptions = students.map(s => ({ value: s.id, label: `${s.firstName} ${s.lastName}`, sub: s.studentCode || '' }));
  const yearOptions    = years.map(y => ({ value: y.id, label: y.name }));

  const filtered = classrooms.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return `${r.name} ${r.level}`.toLowerCase().includes(q);
  });

  return (
    <Layout>
      <div className="p-8 max-w-4xl">
        <PageHeader
          title="ห้องเรียน"
          subtitle={`${filtered.length} ห้อง`}
          action={<Btn onClick={openCreate}><Plus size={14} /> เพิ่มห้องเรียน</Btn>}
        />

        <div className="mb-5 max-w-xs">
          <SearchInput value={search} onChange={setSearch} placeholder="ค้นหาห้องเรียน..." />
        </div>

        <div className="space-y-4">
          {filtered.map(r => (
            <Card key={r.id}>
              <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-800">{r.name}</h3>
                    <span className="text-xs text-gray-400">{r.level}{r.room ? ` · ห้อง ${r.room}` : ''}</span>
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{r.students.length} คน</span>
                  </div>
                  {r.homeroomTeacher ? (
                    <div className="flex items-center gap-1.5 mt-1">
                      <UserCheck size={12} className="text-indigo-500" />
                      <span className="text-xs text-indigo-600 font-medium">ครูประจำชั้น: {r.homeroomTeacher.firstName} {r.homeroomTeacher.lastName}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-300 mt-1 block">ยังไม่มีครูประจำชั้น</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Btn variant="outline" size="sm" onClick={() => openAssign(r)}>+ นักเรียน</Btn>
                  <Btn variant="ghost" size="sm" onClick={() => openEdit(r)}>แก้ไข</Btn>
                  <Btn variant="danger" size="sm" onClick={() => deleteRoom(r.id)}>ลบ</Btn>
                </div>
              </div>

              <div className="px-5 py-3">
                {r.students.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {r.students.map(s => (
                      <div key={s.id} className="flex items-center gap-1.5 bg-slate-50 border border-gray-100 text-gray-600 text-xs px-2.5 py-1.5 rounded-lg">
                        <span>{s.student.firstName} {s.student.lastName}</span>
                        {s.student.studentCode && <span className="text-gray-300 font-mono">{s.student.studentCode}</span>}
                        <button onClick={() => removeStudent(s.id)} className="text-gray-300 hover:text-red-400 ml-0.5 transition-colors">×</button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">ยังไม่มีนักเรียน</p>
                )}
              </div>
            </Card>
          ))}
          {filtered.length === 0 && <EmptyState text={search ? 'ไม่พบห้องเรียน' : 'ยังไม่มีห้องเรียน'} />}
        </div>
      </div>

      {/* Classroom Modal */}
      {showModal && (
        <Modal title={editRoom ? 'แก้ไขห้องเรียน' : 'เพิ่มห้องเรียน'} onClose={() => setShowModal(false)}>
          <ErrBox msg={error} />
          <form onSubmit={saveRoom} className="space-y-4">
            <Field label="ชื่อห้อง เช่น ม.1/1"><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></Field>
            <Field label="ระดับชั้น เช่น ม.1"><Input value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} required /></Field>
            <Field label="เลขห้อง (optional)"><Input value={form.room} onChange={e => setForm({ ...form, room: e.target.value })} /></Field>
            <Field label="ครูประจำชั้น">
              <TomSelectSingle
                options={[{ value: '', label: '-- ยังไม่กำหนด --' }, ...teacherOptions]}
                value={form.homeroomTeacherId}
                onChange={v => setForm({ ...form, homeroomTeacherId: v })}
                placeholder="-- ยังไม่กำหนด --"
              />
            </Field>
            <ModalFooter onClose={() => setShowModal(false)} saving={saving} />
          </form>
        </Modal>
      )}

      {/* Assign Student Modal */}
      {showAssignModal && (
        <Modal title={`เพิ่มนักเรียน — ${selectedRoom?.name}`} onClose={() => setShowAssignModal(false)}>
          <ErrBox msg={error} />
          <form onSubmit={saveAssign} className="space-y-4">
            <Field label="นักเรียน">
              <TomSelectSingle
                options={studentOptions}
                value={assignForm.studentId}
                onChange={v => setAssignForm({ ...assignForm, studentId: v })}
                placeholder="-- เลือกนักเรียน --"
                required
              />
            </Field>
            <Field label="ปีการศึกษา">
              <TomSelectSingle
                options={yearOptions}
                value={assignForm.academicYearId}
                onChange={v => setAssignForm({ ...assignForm, academicYearId: v })}
                placeholder="-- เลือกปีการศึกษา --"
                required
              />
            </Field>
            <ModalFooter onClose={() => setShowAssignModal(false)} saving={saving} submitLabel="เพิ่ม" />
          </form>
        </Modal>
      )}
    </Layout>
  );
}
