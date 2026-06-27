import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">

      {/* ── Left panel ─────────────────────────────────────────── */}
      <div
        className="hidden lg:flex lg:w-[52%] relative flex-col justify-between p-12 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 45%, #4338ca 100%)' }}
      >
        {/* decorative circles */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #a5b4fc, transparent)' }} />
        <div className="absolute top-1/2 -right-40 w-[500px] h-[500px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #818cf8, transparent)' }} />
        <div className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #c7d2fe, transparent)' }} />

        {/* grid dots */}
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'radial-gradient(circle, #e0e7ff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }} />

        {/* top logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 3L2 8l10 5 10-5-10-5Z" fill="white" opacity="0.9"/>
                <path d="M2 16l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.7"/>
                <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
              </svg>
            </div>
            <span className="text-white font-semibold tracking-wide">School System</span>
          </div>
        </div>

        {/* center content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center py-16">
          <p className="text-indigo-300 text-sm font-medium tracking-widest uppercase mb-4">ระบบบริหารจัดการโรงเรียน</p>
          <h2 className="text-white text-4xl font-bold leading-tight mb-5">
            จัดการข้อมูล<br />
            <span className="text-indigo-300">ครบวงจร</span><br />
            ในที่เดียว
          </h2>
          <p className="text-indigo-200/70 text-sm leading-relaxed max-w-xs">
            ระบบจัดการนักเรียน ครู ผู้ปกครอง คะแนน การเข้าเรียน และรายงานผล ทั้งหมดรวมอยู่ในแพลตฟอร์มเดียว
          </p>

          {/* stats strip */}
          <div className="flex gap-8 mt-10">
            {[['56+', 'นักเรียน'], ['12', 'ครู'], ['8', 'ห้องเรียน']].map(([num, label]) => (
              <div key={label}>
                <p className="text-white text-2xl font-bold">{num}</p>
                <p className="text-indigo-300/70 text-xs mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* bottom caption */}
        <div className="relative z-10">
          <p className="text-indigo-300/50 text-xs">Secure access for authorized personnel</p>
        </div>
      </div>

      {/* ── Right panel ────────────────────────────────────────── */}
      <div className="flex-1 bg-white flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[380px]">

          {/* mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 3L2 8l10 5 10-5-10-5Z" fill="white"/>
              </svg>
            </div>
            <span className="font-semibold text-gray-800">School System</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1.5">ยินดีต้อนรับ</h1>
            <p className="text-gray-400 text-sm">กรุณาเข้าสู่ระบบเพื่อดำเนินการต่อ</p>
          </div>

          {/* error */}
          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-5">
              <div className="w-4 h-4 rounded-full bg-red-400 flex-shrink-0 mt-0.5 flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">!</span>
              </div>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* email */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">อีเมล</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email" required
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all"
                />
              </div>
            </div>

            {/* password */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">รหัสผ่าน</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPw ? 'text' : 'password'} required
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all"
                />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* submit */}
            <button
              type="submit" disabled={loading}
              className="relative w-full mt-2 py-3 rounded-xl font-semibold text-sm text-white overflow-hidden transition-all disabled:opacity-60 group"
              style={{ background: loading ? '#4f46e5' : 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading
                  ? <><span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />กำลังเข้าสู่ระบบ...</>
                  : <>{`เข้าสู่ระบบ`}<ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" /></>
                }
              </span>
              {!loading && (
                <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #4338ca, #4f46e5)' }} />
              )}
            </button>
          </form>

          {/* divider */}
          <div className="flex items-center gap-3 mt-7 mb-5">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-300">บัญชีทดสอบ</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* demo accounts */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { role: 'Admin',    email: 'admin@school.com',   pw: 'admin1234',   color: 'violet' },
              { role: 'ครู',      email: 'somchai@school.com', pw: 'teacher1234', color: 'indigo' },
              { role: 'นักเรียน', email: 'std001@school.com',  pw: 'student1234', color: 'teal'   },
              { role: 'ผู้ปกครอง',email: 'p001@gmail.com',     pw: 'parent1234',  color: 'amber'  },
            ].map(({ role, email, pw, color }) => (
              <button key={role}
                type="button"
                onClick={() => setForm({ email, password: pw })}
                className={`text-left px-3 py-2.5 rounded-xl border text-xs transition-all hover:shadow-sm ${
                  color === 'violet' ? 'border-violet-100 bg-violet-50 hover:bg-violet-100 text-violet-700' :
                  color === 'indigo' ? 'border-indigo-100 bg-indigo-50 hover:bg-indigo-100 text-indigo-700' :
                  color === 'teal'   ? 'border-teal-100 bg-teal-50 hover:bg-teal-100 text-teal-700' :
                  'border-amber-100 bg-amber-50 hover:bg-amber-100 text-amber-700'
                }`}
              >
                <p className="font-semibold">{role}</p>
                <p className="opacity-60 truncate mt-0.5 font-mono text-[10px]">{email}</p>
              </button>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
