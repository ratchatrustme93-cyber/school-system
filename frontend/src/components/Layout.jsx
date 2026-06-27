import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Megaphone, Users, CalendarDays, School,
  BookOpen, ClipboardList, CheckSquare, BarChart2,
  GraduationCap, FileText, FolderOpen, LogOut, UserCircle,
  ChevronRight,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard',          label: 'ภาพรวม',          icon: LayoutDashboard, roles: null },
  { to: '/announcements',      label: 'ประกาศ / ข่าว',    icon: Megaphone,       roles: null },
  { to: '/users',              label: 'ผู้ใช้งาน',         icon: Users,           roles: ['ADMIN'] },
  { to: '/academic-years',     label: 'ปีการศึกษา',        icon: CalendarDays,    roles: ['ADMIN'] },
  { to: '/classrooms',         label: 'ห้องเรียน',          icon: School,          roles: ['ADMIN'] },
  { to: '/subjects',           label: 'วิชาเรียน',          icon: BookOpen,        roles: ['ADMIN'] },
  { to: '/enrollments',        label: 'ลงทะเบียน',         icon: ClipboardList,   roles: ['ADMIN'] },
  { to: '/attendance',         label: 'เช็คชื่อ',           icon: CheckSquare,     roles: ['ADMIN', 'TEACHER'] },
  { to: '/attendance-summary', label: 'สรุปเช็คชื่อ',      icon: BarChart2,       roles: ['ADMIN', 'TEACHER'] },
  { to: '/grades',             label: 'คะแนน / เกรด',      icon: GraduationCap,   roles: null },
  { to: '/transcript',         label: 'ผลการเรียน',        icon: FileText,        roles: null },
  { to: '/student-logs',       label: 'บันทึกนักเรียน',    icon: FolderOpen,      roles: null },
];

const ROLE_LABEL = {
  ADMIN: 'ผู้ดูแลระบบ',
  TEACHER: 'ครู',
  STUDENT: 'นักเรียน',
  PARENT: 'ผู้ปกครอง',
};

const ROLE_COLOR = {
  ADMIN:   'bg-violet-400/20 text-violet-200',
  TEACHER: 'bg-indigo-400/20 text-indigo-200',
  STUDENT: 'bg-teal-400/20 text-teal-200',
  PARENT:  'bg-amber-400/20 text-amber-200',
};

function Initials({ name }) {
  const letters = name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || '?';
  return (
    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
      {letters}
    </div>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const visible = navItems.filter(item => !item.roles || item.roles.includes(user?.role));
  const fullName = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();

  return (
    <div className="flex h-screen" style={{ background: '#f4f6fb' }}>

      {/* ── Sidebar ───────────────────────────────────────────── */}
      <aside
        className="w-60 flex flex-col shrink-0 relative overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #1e1b4b 0%, #312e81 60%, #3730a3 100%)' }}
      >
        {/* subtle dot grid */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle, #e0e7ff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }} />

        {/* logo */}
        <div className="relative px-5 pt-5 pb-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(255,255,255,0.12)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 3L2 8l10 5 10-5-10-5Z" fill="white" opacity="0.9"/>
                <path d="M2 16l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.6"/>
                <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.4"/>
              </svg>
            </div>
            <div>
              <p className="text-white text-sm font-semibold leading-tight">School System</p>
              <p className="text-indigo-300/60 text-[10px]">v1.0</p>
            </div>
          </div>
        </div>

        {/* role chip */}
        <div className="relative px-5 pt-3.5 pb-1">
          <p className="text-indigo-300/50 text-[10px] uppercase tracking-widest mb-2">เมนู</p>
        </div>

        {/* nav */}
        <nav className="relative flex-1 px-3 space-y-0.5 overflow-y-auto pb-3">
          {visible.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? 'bg-white/[0.12] text-white font-medium shadow-sm'
                    : 'text-indigo-200/70 hover:bg-white/[0.06] hover:text-indigo-100'
                }`
              }>
              {({ isActive }) => (
                <>
                  <Icon size={15} strokeWidth={isActive ? 2 : 1.75} />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight size={12} className="opacity-40" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* user footer */}
        <div className="relative px-4 py-4 border-t border-white/[0.07]">
          <div className="flex items-center gap-3 mb-3">
            <Initials name={fullName} />
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{fullName}</p>
              <span className={`inline-flex items-center text-[10px] font-medium px-1.5 py-0.5 rounded-md mt-0.5 ${ROLE_COLOR[user?.role]}`}>
                {ROLE_LABEL[user?.role]}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {user?.role === 'STUDENT' && (
              <button
                onClick={() => navigate(`/students/${user.id}`)}
                className="flex-1 flex items-center justify-center gap-1.5 text-[11px] text-indigo-300/70 hover:text-indigo-100 transition-colors py-1.5 rounded-lg hover:bg-white/[0.06]"
              >
                <UserCircle size={12} />
                โปรไฟล์
              </button>
            )}
            <button onClick={logout}
              className="flex-1 flex items-center justify-center gap-1.5 text-[11px] text-indigo-300/70 hover:text-red-300 transition-colors py-1.5 rounded-lg hover:bg-white/[0.06]">
              <LogOut size={12} />
              ออกจากระบบ
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main ──────────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
