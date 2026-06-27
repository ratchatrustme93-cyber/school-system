import { useState, useEffect } from 'react';
import { Plus, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { PageHeader, Card, Table, Thead, Th, Td, Btn, Modal, Field, Input, Select, ErrBox, ModalFooter, Badge, EmptyState, SearchInput } from '../../components/ui';
import api from '../../lib/axios';

const ROLES = ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'];
const ROLE_LABEL = { ADMIN: 'ผู้ดูแลระบบ', TEACHER: 'ครู', STUDENT: 'นักเรียน', PARENT: 'ผู้ปกครอง' };
const ROLE_COLOR = { ADMIN: 'violet', TEACHER: 'indigo', STUDENT: 'teal', PARENT: 'amber' };

const emptyForm = { email: '', password: '', firstName: '', lastName: '', phone: '', role: 'STUDENT', studentCode: '' };

export default function Users() {
  const navigate = useNavigate();
  const [users, setUsers]       = useState([]);
  const [filter, setFilter]     = useState('');
  const [search, setSearch]     = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm]         = useState(emptyForm);
  const [error, setError]       = useState('');
  const [saving, setSaving]     = useState(false);

  const fetch = () => api.get('/users' + (filter ? `?role=${filter}` : '')).then(r => setUsers(r.data));
  useEffect(() => { fetch(); }, [filter]);

  const openCreate = () => { setEditUser(null); setForm(emptyForm); setError(''); setShowModal(true); };
  const openEdit = (u) => {
    setEditUser(u);
    setForm({ email: u.email, password: '', firstName: u.firstName, lastName: u.lastName, phone: u.phone || '', role: u.role, studentCode: u.studentCode || '' });
    setError(''); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form };
      if (editUser && !payload.password) delete payload.password;
      if (editUser) await api.put(`/users/${editUser.id}`, payload);
      else await api.post('/users', payload);
      setShowModal(false); fetch();
    } catch (err) { setError(err.response?.data?.error || 'เกิดข้อผิดพลาด'); }
    finally { setSaving(false); }
  };

  const deactivate = async (id) => {
    if (!confirm('ปิดใช้งานผู้ใช้นี้?')) return;
    await api.delete(`/users/${id}`); fetch();
  };

  const filtered = users.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    return `${u.firstName} ${u.lastName} ${u.email} ${u.studentCode || ''}`.toLowerCase().includes(q);
  });

  return (
    <Layout>
      <div className="p-8 max-w-5xl">
        <PageHeader
          title="ผู้ใช้งาน"
          subtitle={`${filtered.length} รายการ`}
          action={<Btn onClick={openCreate}><Plus size={14} /> เพิ่มผู้ใช้</Btn>}
        />

        {/* Filter + Search row */}
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          <div className="flex gap-2">
            {['', ...ROLES].map(r => (
              <button key={r} onClick={() => setFilter(r)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border ${filter === r ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-400 border-gray-200 hover:bg-gray-50 hover:border-gray-300'}`}>
                {r ? ROLE_LABEL[r] : 'ทั้งหมด'}
              </button>
            ))}
          </div>
          <div className="ml-auto w-64">
            <SearchInput value={search} onChange={setSearch} placeholder="ค้นหาชื่อ, อีเมล, รหัส..." />
          </div>
        </div>

        <Card>
          <Table>
            <Thead>
              <tr>
                <Th>ชื่อ-นามสกุล</Th>
                <Th>อีเมล</Th>
                <Th>บทบาท</Th>
                <Th>รหัสนักเรียน</Th>
                <Th>สถานะ</Th>
                <Th></Th>
              </tr>
            </Thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(u => (
                <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                  <Td><span className="font-medium text-gray-700">{u.firstName} {u.lastName}</span></Td>
                  <Td><span className="text-gray-400">{u.email}</span></Td>
                  <Td><Badge label={ROLE_LABEL[u.role]} color={ROLE_COLOR[u.role]} /></Td>
                  <Td><span className="text-gray-400 text-xs font-mono">{u.studentCode || '—'}</span></Td>
                  <Td>
                    <span className={`text-xs font-medium ${u.isActive ? 'text-emerald-600' : 'text-gray-300'}`}>
                      {u.isActive ? 'ใช้งาน' : 'ปิดใช้งาน'}
                    </span>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-3">
                      {u.role === 'STUDENT' && (
                        <button onClick={() => navigate(`/students/${u.id}`)} className="text-indigo-500 hover:text-indigo-700 transition-colors" title="ดูโปรไฟล์">
                          <UserCircle size={16} />
                        </button>
                      )}
                      <Btn variant="ghost" size="sm" onClick={() => openEdit(u)}>แก้ไข</Btn>
                      {u.isActive && <Btn variant="danger" size="sm" onClick={() => deactivate(u.id)}>ปิดใช้งาน</Btn>}
                    </div>
                  </Td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6}><EmptyState text={search ? 'ไม่พบผู้ใช้' : 'ไม่มีข้อมูล'} /></td></tr>}
            </tbody>
          </Table>
        </Card>
      </div>

      {showModal && (
        <Modal title={editUser ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้ใหม่'} onClose={() => setShowModal(false)}>
          <ErrBox msg={error} />
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="ชื่อ"><Input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required /></Field>
              <Field label="นามสกุล"><Input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required /></Field>
            </div>
            <Field label="อีเมล"><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></Field>
            <Field label={editUser ? 'รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)' : 'รหัสผ่าน'}>
              <Input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required={!editUser} />
            </Field>
            <Field label="เบอร์โทร"><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="บทบาท">
              <Select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                {ROLES.map(r => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </Select>
            </Field>
            {form.role === 'STUDENT' && (
              <Field label="รหัสนักเรียน"><Input value={form.studentCode} onChange={e => setForm({ ...form, studentCode: e.target.value })} /></Field>
            )}
            <ModalFooter onClose={() => setShowModal(false)} saving={saving} />
          </form>
        </Modal>
      )}
    </Layout>
  );
}
