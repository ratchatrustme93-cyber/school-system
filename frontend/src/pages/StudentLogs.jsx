import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Layout from '../components/Layout';
import { PageHeader, Btn, Modal, Field, Input, Select, ErrBox, ModalFooter, Badge } from '../components/ui';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';

const LOG_TYPES = [
  { value: 'BEHAVIOR',    label: 'พฤติกรรม',     color: 'indigo' },
  { value: 'DISCIPLINE',  label: 'วินัย',         color: 'red' },
  { value: 'COUNSELING',  label: 'แนะแนว',       color: 'violet' },
  { value: 'HEALTH',      label: 'สุขภาพ',        color: 'teal' },
  { value: 'ACHIEVEMENT', label: 'ความสำเร็จ',   color: 'amber' },
  { value: 'NOTE',        label: 'บันทึกทั่วไป',  color: 'gray' },
];
const SEVERITY = [
  { value: 'LOW',    label: 'ปกติ',     color: 'gray' },
  { value: 'MEDIUM', label: 'ปานกลาง', color: 'amber' },
  { value: 'HIGH',   label: 'สำคัญ',   color: 'red' },
];

const typeOf = (v) => LOG_TYPES.find(t => t.value === v);
const sevOf  = (v) => SEVERITY.find(s => s.value === v);
const emptyForm = { type: 'NOTE', severity: 'LOW', title: '', content: '', parentNotified: false };

export default function StudentLogs() {
  const { user } = useAuth();
  const isAdminOrTeacher = ['ADMIN', 'TEACHER'].includes(user.role);
  const isParent = user.role === 'PARENT';

  const [students, setStudents]     = useState([]);
  const [selected, setSelected]     = useState(null);
  const [logs, setLogs]             = useState([]);
  const [filterType, setFilterType] = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [editLog, setEditLog]       = useState(null);
  const [form, setForm]             = useState(emptyForm);
  const [error, setError]           = useState('');
  const [saving, setSaving]         = useState(false);

  useEffect(() => {
    if (isAdminOrTeacher) {
      api.get('/users?role=STUDENT').then(r => setStudents(r.data));
    } else if (isParent) {
      api.get('/reports/dashboard').then(r => setStudents(r.data.children?.map(c => c.student) || []));
    } else {
      loadLogs(user.id);
    }
  }, []);

  const loadLogs = async (studentId, type = filterType) => {
    if (studentId) setSelected({ id: studentId });
    const params = new URLSearchParams({ studentId: studentId || selected?.id });
    if (type) params.set('type', type);
    const r = await api.get(`/student-logs?${params}`);
    setLogs(r.data);
  };

  const applyFilter = (type) => { setFilterType(type); loadLogs(selected?.id || user.id, type); };

  const openCreate = () => { setEditLog(null); setForm(emptyForm); setError(''); setShowModal(true); };
  const openEdit   = (log) => {
    setEditLog(log);
    setForm({ type: log.type, severity: log.severity, title: log.title, content: log.content, parentNotified: log.parentNotified });
    setError(''); setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editLog) await api.put(`/student-logs/${editLog.id}`, form);
      else await api.post('/student-logs', { ...form, studentId: selected.id });
      setShowModal(false); loadLogs(selected?.id || user.id);
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!confirm('ลบบันทึกนี้?')) return;
    await api.delete(`/student-logs/${id}`); loadLogs(selected?.id || user.id);
  };

  const toggleNotify = async (id) => {
    await api.patch(`/student-logs/${id}/notify`); loadLogs(selected?.id || user.id);
  };

  const canEdit = (log) => user.role === 'ADMIN' || (user.role === 'TEACHER' && log.authorId === user.id);
  const selectedStudent = students.find(s => s.id === selected?.id);

  return (
    <Layout>
      <div className="p-8 flex gap-6 max-w-5xl">

        {/* Left: student list */}
        {(isAdminOrTeacher || isParent) && (
          <div className="w-56 shrink-0">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">นักเรียน</p>
            <div className="space-y-1.5">
              {students.map(s => (
                <button key={s.id} onClick={() => { setSelected(s); loadLogs(s.id); }}
                  className={`w-full text-left px-3.5 py-3 rounded-xl text-sm border transition-all ${
                    selected?.id === s.id
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                      : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-gray-600'
                  }`}>
                  <p className="font-semibold text-[13px]">{s.firstName} {s.lastName}</p>
                  {s.studentCode && <p className="text-xs text-gray-400 mt-0.5 font-mono">{s.studentCode}</p>}
                </button>
              ))}
              {students.length === 0 && <p className="text-xs text-gray-400">ไม่มีข้อมูล</p>}
            </div>
          </div>
        )}

        {/* Right: timeline */}
        <div className="flex-1">
          {(selected || user.role === 'STUDENT') ? (
            <>
              <PageHeader
                title={user.role === 'STUDENT' ? 'บันทึกของฉัน' : `${selectedStudent?.firstName} ${selectedStudent?.lastName}`}
                subtitle={`${logs.length} รายการ`}
                action={isAdminOrTeacher && (
                  <Btn onClick={openCreate}><Plus size={14} /> เพิ่มบันทึก</Btn>
                )}
              />

              {/* Type filter */}
              <div className="flex flex-wrap gap-1.5 mb-5">
                <button onClick={() => applyFilter('')}
                  className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all ${
                    !filterType
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                  }`}>
                  ทั้งหมด
                </button>
                {LOG_TYPES.map(t => (
                  <button key={t.value} onClick={() => applyFilter(t.value)}
                    className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all ${
                      filterType === t.value
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                    }`}>
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Timeline */}
              <div className="space-y-3">
                {logs.map(log => {
                  const t = typeOf(log.type);
                  const s = sevOf(log.severity);
                  return (
                    <div key={log.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <Badge label={t?.label} color={t?.color} />
                            <Badge label={s?.label} color={s?.color} />
                            {log.parentNotified && <Badge label="แจ้งผู้ปกครองแล้ว" color="teal" />}
                          </div>
                          <p className="font-semibold text-gray-800 text-sm">{log.title}</p>
                          <p className="text-sm text-gray-500 mt-1.5 leading-relaxed whitespace-pre-wrap">{log.content}</p>
                          <p className="text-xs text-gray-300 mt-2.5">
                            {log.author.firstName} {log.author.lastName} · {new Date(log.createdAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        {canEdit(log) && (
                          <div className="flex flex-col gap-1.5 items-end shrink-0">
                            <button onClick={() => toggleNotify(log.id)}
                              className={`text-xs px-2.5 py-1.5 rounded-xl border font-semibold transition-all ${
                                log.parentNotified
                                  ? 'bg-teal-50 border-teal-200 text-teal-600'
                                  : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                              }`}>
                              {log.parentNotified ? 'แจ้งแล้ว' : 'แจ้งผู้ปกครอง'}
                            </button>
                            <div className="flex gap-2">
                              <Btn variant="ghost" size="sm" onClick={() => openEdit(log)}>แก้ไข</Btn>
                              <Btn variant="danger" size="sm" onClick={() => remove(log.id)}>ลบ</Btn>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {logs.length === 0 && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-16">
                    <p className="text-sm text-gray-400">ยังไม่มีบันทึก</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-20">
              <p className="text-sm text-gray-400">เลือกนักเรียนทางซ้ายเพื่อดูบันทึก</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title={editLog ? 'แก้ไขบันทึก' : 'เพิ่มบันทึกใหม่'} onClose={() => setShowModal(false)} width="max-w-lg">
          <ErrBox msg={error} />
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="ประเภท">
                <Select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {LOG_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </Select>
              </Field>
              <Field label="ความสำคัญ">
                <Select value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })}>
                  {SEVERITY.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </Select>
              </Field>
            </div>
            <Field label="หัวข้อ"><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required /></Field>
            <Field label="รายละเอียด">
              <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required rows={4}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-800 resize-none
                  focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all" />
            </Field>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={form.parentNotified} onChange={e => setForm({ ...form, parentNotified: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
              <span className="text-sm text-gray-600">แจ้งผู้ปกครองแล้ว</span>
            </label>
            <ModalFooter onClose={() => setShowModal(false)} saving={saving} />
          </form>
        </Modal>
      )}
    </Layout>
  );
}
