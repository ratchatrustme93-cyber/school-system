import { useState, useEffect } from 'react';
import { Plus, Pin } from 'lucide-react';
import Layout from '../components/Layout';
import { PageHeader, Btn, Modal, Field, Input, ErrBox, ModalFooter } from '../components/ui';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';

const emptyForm = { title: '', content: '', isPinned: false };

const Textarea = ({ value, onChange, rows = 5, required }) => (
  <textarea value={value} onChange={onChange} required={required} rows={rows}
    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800
      focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all resize-none" />
);

export default function Announcements() {
  const { user } = useAuth();
  const isAdmin = user.role === 'ADMIN';
  const [items, setItems]         = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [form, setForm]           = useState(emptyForm);
  const [error, setError]         = useState('');
  const [saving, setSaving]       = useState(false);

  const fetch = () => api.get('/announcements').then(r => setItems(r.data));
  useEffect(() => { fetch(); }, []);

  const openCreate = () => { setEditItem(null); setForm(emptyForm); setError(''); setShowModal(true); };
  const openEdit   = (a) => { setEditItem(a); setForm({ title: a.title, content: a.content, isPinned: a.isPinned }); setError(''); setShowModal(true); };
  const save = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editItem) await api.put(`/announcements/${editItem.id}`, form);
      else await api.post('/announcements', form);
      setShowModal(false); fetch();
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };
  const remove = async (id) => {
    if (!confirm('ลบประกาศนี้?')) return;
    await api.delete(`/announcements/${id}`); fetch();
  };

  return (
    <Layout>
      <div className="p-8 max-w-3xl">
        <PageHeader
          title="ประกาศ / ข่าวสาร"
          subtitle={`${items.length} รายการ`}
          action={isAdmin && (
            <Btn onClick={openCreate}>
              <Plus size={14} /> เพิ่มประกาศ
            </Btn>
          )}
        />

        <div className="space-y-3">
          {items.map(a => (
            <div key={a.id}
              className={`bg-white rounded-2xl border shadow-sm p-5 transition-shadow hover:shadow-md ${a.isPinned ? 'border-indigo-200' : 'border-gray-100'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {a.isPinned && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100 px-2.5 py-0.5 rounded-full">
                        <Pin size={9} /> ปักหมุด
                      </span>
                    )}
                    <h3 className="font-bold text-gray-800 text-sm">{a.title}</h3>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed whitespace-pre-wrap">{a.content}</p>
                  <p className="text-xs text-gray-300 mt-3">
                    {a.author.firstName} {a.author.lastName}
                    {' · '}
                    {new Date(a.createdAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                {isAdmin && (
                  <div className="flex gap-2 shrink-0">
                    <Btn variant="ghost" size="sm" onClick={() => openEdit(a)}>แก้ไข</Btn>
                    <Btn variant="danger" size="sm" onClick={() => remove(a.id)}>ลบ</Btn>
                  </div>
                )}
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mb-3 text-2xl text-gray-300">📢</div>
              <p className="text-sm text-gray-400">ยังไม่มีประกาศ</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title={editItem ? 'แก้ไขประกาศ' : 'เพิ่มประกาศใหม่'} onClose={() => setShowModal(false)} width="max-w-lg">
          <ErrBox msg={error} />
          <form onSubmit={save} className="space-y-4">
            <Field label="หัวข้อ"><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required /></Field>
            <Field label="เนื้อหา">
              <Textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required />
            </Field>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={form.isPinned} onChange={e => setForm({ ...form, isPinned: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
              <span className="text-sm text-gray-600">ปักหมุดประกาศนี้</span>
            </label>
            <ModalFooter onClose={() => setShowModal(false)} saving={saving} />
          </form>
        </Modal>
      )}
    </Layout>
  );
}
