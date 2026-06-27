import { useState, useEffect } from 'react';
import { Plus, BookOpen } from 'lucide-react';
import Layout from '../../components/Layout';
import { PageHeader, Btn, Modal, Field, Input, ErrBox, ModalFooter, SearchInput } from '../../components/ui';
import { TomSelectSingle } from '../../components/TomSelect';
import api from '../../lib/axios';

const emptyForm = { code: '', name: '', credits: '1', level: '' };

export default function Subjects() {
  const [subjects, setSubjects]         = useState([]);
  const [teachers, setTeachers]         = useState([]);
  const [classrooms, setClassrooms]     = useState([]);
  const [terms, setTerms]               = useState([]);
  const [search, setSearch]             = useState('');
  const [showModal, setShowModal]       = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [editSubject, setEditSubject]   = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [form, setForm]                 = useState(emptyForm);
  const [assignForm, setAssignForm]     = useState({ teacherId: '', classroomId: '', termId: '' });
  const [error, setError]               = useState('');
  const [saving, setSaving]             = useState(false);

  const fetchAll = async () => {
    const [rSubjects, rTeachers, rRooms, rYears] = await Promise.all([
      api.get('/subjects'),
      api.get('/users?role=TEACHER'),
      api.get('/classrooms'),
      api.get('/academic-years'),
    ]);
    setSubjects(rSubjects.data);
    setTeachers(rTeachers.data);
    setClassrooms(rRooms.data);
    setTerms(rYears.data.flatMap(y => y.terms.map(t => ({ ...t, yearName: y.name }))));
  };
  useEffect(() => { fetchAll(); }, []);

  const openCreate  = () => { setEditSubject(null); setForm(emptyForm); setError(''); setShowModal(true); };
  const openEdit    = (s) => { setEditSubject(s); setForm({ code: s.code, name: s.name, credits: String(s.credits), level: s.level || '' }); setError(''); setShowModal(true); };
  const openAssign  = (s) => { setSelectedSubject(s); setAssignForm({ teacherId: '', classroomId: '', termId: '' }); setError(''); setShowAssignModal(true); };

  const saveSubject = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editSubject) await api.put(`/subjects/${editSubject.id}`, form);
      else await api.post('/subjects', form);
      setShowModal(false); fetchAll();
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };

  const saveAssign = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await api.post(`/subjects/${selectedSubject.id}/assign`, {
        teacherId:   parseInt(assignForm.teacherId),
        classroomId: parseInt(assignForm.classroomId),
        termId:      parseInt(assignForm.termId),
      });
      setShowAssignModal(false); fetchAll();
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };

  const removeAssign = async (assignId) => {
    if (!confirm('ยกเลิกการกำหนดครูนี้?')) return;
    await api.delete(`/subjects/assign/${assignId}`); fetchAll();
  };

  const deleteSubject = async (id) => {
    if (!confirm('ลบวิชานี้?')) return;
    await api.delete(`/subjects/${id}`); fetchAll();
  };

  const teacherOptions  = teachers.map(t => ({ value: t.id, label: `${t.firstName} ${t.lastName}` }));
  const classroomOptions = classrooms.map(r => ({ value: r.id, label: r.name }));
  const termOptions     = terms.map(t => ({ value: t.id, label: `${t.yearName} ภาคเรียนที่ ${t.termNumber}` }));

  const filtered = subjects.filter(s => {
    if (!search) return true;
    const q = search.toLowerCase();
    return `${s.name} ${s.code} ${s.level || ''}`.toLowerCase().includes(q);
  });

  return (
    <Layout>
      <div className="p-8 max-w-4xl">
        <PageHeader
          title="วิชาเรียน"
          subtitle={`${filtered.length} วิชา`}
          action={<Btn onClick={openCreate}><Plus size={14} /> เพิ่มวิชา</Btn>}
        />

        <div className="mb-5 max-w-xs">
          <SearchInput value={search} onChange={setSearch} placeholder="ค้นหาวิชา..." />
        </div>

        <div className="space-y-4">
          {filtered.map(s => (
            <div key={s.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-50 flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5">
                    <BookOpen size={15} className="text-indigo-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-mono bg-gray-100 text-gray-500 px-2 py-0.5 rounded-lg">{s.code}</span>
                      {s.level && <span className="text-xs text-gray-400">{s.level}</span>}
                      <span className="text-xs text-gray-400">{s.credits} หน่วยกิต</span>
                    </div>
                    <h3 className="font-bold text-gray-800">{s.name}</h3>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Btn variant="outline" size="sm" onClick={() => openAssign(s)}>+ ครู</Btn>
                  <Btn variant="ghost" size="sm" onClick={() => openEdit(s)}>แก้ไข</Btn>
                  <Btn variant="danger" size="sm" onClick={() => deleteSubject(s.id)}>ลบ</Btn>
                </div>
              </div>

              {s.teacherSubjects.length > 0 && (
                <div className="px-5 py-3 space-y-1.5">
                  {s.teacherSubjects.map(ts => (
                    <div key={ts.id} className="flex items-center justify-between bg-indigo-50 border border-indigo-100 rounded-xl px-3.5 py-2.5">
                      <span className="text-sm font-semibold text-indigo-700">{ts.teacher.firstName} {ts.teacher.lastName}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400">{ts.classroom.name} · {ts.term.yearName} ภาค {ts.term.termNumber}</span>
                        <Btn variant="danger" size="sm" onClick={() => removeAssign(ts.id)}>ลบ</Btn>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-16">
              <p className="text-sm text-gray-400">{search ? 'ไม่พบวิชา' : 'ยังไม่มีวิชา'}</p>
            </div>
          )}
        </div>
      </div>

      {/* Subject Modal */}
      {showModal && (
        <Modal title={editSubject ? 'แก้ไขวิชา' : 'เพิ่มวิชาใหม่'} onClose={() => setShowModal(false)}>
          <ErrBox msg={error} />
          <form onSubmit={saveSubject} className="space-y-4">
            <Field label="รหัสวิชา"><Input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} required /></Field>
            <Field label="ชื่อวิชา"><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="หน่วยกิต"><Input type="number" value={form.credits} onChange={e => setForm({ ...form, credits: e.target.value })} required /></Field>
              <Field label="ระดับชั้น"><Input value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} /></Field>
            </div>
            <ModalFooter onClose={() => setShowModal(false)} saving={saving} />
          </form>
        </Modal>
      )}

      {/* Assign Teacher Modal */}
      {showAssignModal && (
        <Modal title={`กำหนดครูประจำวิชา — ${selectedSubject?.name}`} onClose={() => setShowAssignModal(false)}>
          <ErrBox msg={error} />
          <form onSubmit={saveAssign} className="space-y-4">
            <Field label="ครู">
              <TomSelectSingle
                options={teacherOptions}
                value={assignForm.teacherId}
                onChange={v => setAssignForm({ ...assignForm, teacherId: v })}
                placeholder="-- เลือกครู --"
                required
              />
            </Field>
            <Field label="ห้องเรียน">
              <TomSelectSingle
                options={classroomOptions}
                value={assignForm.classroomId}
                onChange={v => setAssignForm({ ...assignForm, classroomId: v })}
                placeholder="-- เลือกห้องเรียน --"
                required
              />
            </Field>
            <Field label="ภาคเรียน">
              <TomSelectSingle
                options={termOptions}
                value={assignForm.termId}
                onChange={v => setAssignForm({ ...assignForm, termId: v })}
                placeholder="-- เลือกภาคเรียน --"
                required
              />
            </Field>
            <ModalFooter onClose={() => setShowAssignModal(false)} saving={saving} />
          </form>
        </Modal>
      )}
    </Layout>
  );
}
