import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Layout from '../../components/Layout';
import { PageHeader, Btn, Modal, Field, Input, Select, ErrBox, ModalFooter } from '../../components/ui';
import api from '../../lib/axios';

const emptyYear = { year: '', name: '', isActive: false };
const emptyTerm = { termNumber: '1', startDate: '', endDate: '' };

export default function AcademicYears() {
  const [years, setYears]                   = useState([]);
  const [showYearModal, setShowYearModal]   = useState(false);
  const [showTermModal, setShowTermModal]   = useState(false);
  const [editYear, setEditYear]             = useState(null);
  const [selectedYear, setSelectedYear]     = useState(null);
  const [yearForm, setYearForm]             = useState(emptyYear);
  const [termForm, setTermForm]             = useState(emptyTerm);
  const [error, setError]                   = useState('');
  const [saving, setSaving]                 = useState(false);

  const fetchYears = () => api.get('/academic-years').then(r => setYears(r.data));
  useEffect(() => { fetchYears(); }, []);

  const openCreateYear = () => { setEditYear(null); setYearForm(emptyYear); setError(''); setShowYearModal(true); };
  const openEditYear   = (y) => { setEditYear(y); setYearForm({ year: y.year, name: y.name, isActive: y.isActive }); setError(''); setShowYearModal(true); };
  const openAddTerm    = (y) => { setSelectedYear(y); setTermForm(emptyTerm); setError(''); setShowTermModal(true); };

  const saveYear = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editYear) await api.put(`/academic-years/${editYear.id}`, yearForm);
      else await api.post('/academic-years', yearForm);
      setShowYearModal(false); fetchYears();
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };

  const saveTerm = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await api.post(`/academic-years/${selectedYear.id}/terms`, termForm);
      setShowTermModal(false); fetchYears();
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };

  const deleteYear = async (id) => {
    if (!confirm('ลบปีการศึกษานี้?')) return;
    await api.delete(`/academic-years/${id}`); fetchYears();
  };

  const deleteTerm = async (termId) => {
    if (!confirm('ลบภาคเรียนนี้?')) return;
    await api.delete(`/academic-years/terms/${termId}`); fetchYears();
  };

  return (
    <Layout>
      <div className="p-8 max-w-3xl">
        <PageHeader
          title="ปีการศึกษา"
          subtitle={`${years.length} ปี`}
          action={<Btn onClick={openCreateYear}><Plus size={14} /> เพิ่มปีการศึกษา</Btn>}
        />

        <div className="space-y-4">
          {years.map(y => (
            <div key={y.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-gray-800">{y.name}</h3>
                  {y.isActive && (
                    <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-0.5 rounded-full">
                      ปัจจุบัน
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Btn variant="outline" size="sm" onClick={() => openAddTerm(y)}>+ ภาคเรียน</Btn>
                  <Btn variant="ghost" size="sm" onClick={() => openEditYear(y)}>แก้ไข</Btn>
                  <Btn variant="danger" size="sm" onClick={() => deleteYear(y.id)}>ลบ</Btn>
                </div>
              </div>

              <div className="px-5 py-4">
                {y.terms.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {y.terms.map(t => (
                      <div key={t.id} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-gray-700">ภาคเรียนที่ {t.termNumber}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {new Date(t.startDate).toLocaleDateString('th-TH')} — {new Date(t.endDate).toLocaleDateString('th-TH')}
                          </p>
                        </div>
                        <Btn variant="danger" size="sm" onClick={() => deleteTerm(t.id)}>ลบ</Btn>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">ยังไม่มีภาคเรียน</p>
                )}
              </div>
            </div>
          ))}
          {years.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center py-16">
              <p className="text-sm text-gray-400">ยังไม่มีข้อมูลปีการศึกษา</p>
            </div>
          )}
        </div>
      </div>

      {/* Year Modal */}
      {showYearModal && (
        <Modal title={editYear ? 'แก้ไขปีการศึกษา' : 'เพิ่มปีการศึกษา'} onClose={() => setShowYearModal(false)}>
          <ErrBox msg={error} />
          <form onSubmit={saveYear} className="space-y-4">
            <Field label="ปี (พ.ศ.)">
              <Input type="number" value={yearForm.year} onChange={e => setYearForm({ ...yearForm, year: e.target.value })} required />
            </Field>
            <Field label="ชื่อ เช่น ปีการศึกษา 2568">
              <Input value={yearForm.name} onChange={e => setYearForm({ ...yearForm, name: e.target.value })} required />
            </Field>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={yearForm.isActive} onChange={e => setYearForm({ ...yearForm, isActive: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
              <span className="text-sm text-gray-600">ตั้งเป็นปีการศึกษาปัจจุบัน</span>
            </label>
            <ModalFooter onClose={() => setShowYearModal(false)} saving={saving} />
          </form>
        </Modal>
      )}

      {/* Term Modal */}
      {showTermModal && (
        <Modal title={`เพิ่มภาคเรียน — ${selectedYear?.name}`} onClose={() => setShowTermModal(false)}>
          <ErrBox msg={error} />
          <form onSubmit={saveTerm} className="space-y-4">
            <Field label="ภาคเรียนที่">
              <Select value={termForm.termNumber} onChange={e => setTermForm({ ...termForm, termNumber: e.target.value })}>
                <option value="1">ภาคเรียนที่ 1</option>
                <option value="2">ภาคเรียนที่ 2</option>
              </Select>
            </Field>
            <Field label="วันเริ่มต้น">
              <Input type="date" value={termForm.startDate} onChange={e => setTermForm({ ...termForm, startDate: e.target.value })} required />
            </Field>
            <Field label="วันสิ้นสุด">
              <Input type="date" value={termForm.endDate} onChange={e => setTermForm({ ...termForm, endDate: e.target.value })} required />
            </Field>
            <ModalFooter onClose={() => setShowTermModal(false)} saving={saving} />
          </form>
        </Modal>
      )}
    </Layout>
  );
}
