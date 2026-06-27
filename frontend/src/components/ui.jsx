// Shared UI primitives — modern redesign
import { Search } from 'lucide-react';

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

export function Table({ children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

export function Thead({ children }) {
  return (
    <thead className="text-[11px] text-gray-400 uppercase tracking-wider border-b border-gray-100">
      {children}
    </thead>
  );
}

export function Th({ children, center }) {
  return (
    <th className={`px-5 py-3.5 font-semibold bg-gray-50/80 ${center ? 'text-center' : 'text-left'}`}>
      {children}
    </th>
  );
}

export function Td({ children, center, className = '' }) {
  return (
    <td className={`px-5 py-3.5 ${center ? 'text-center' : ''} ${className}`}>
      {children}
    </td>
  );
}

export function Btn({ children, onClick, type = 'button', variant = 'primary', size = 'md', disabled }) {
  const base = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed';
  const variants = {
    primary: 'text-white shadow-sm hover:shadow-md active:scale-[0.98]',
    ghost:   'text-gray-500 hover:bg-gray-100 hover:text-gray-700',
    danger:  'text-red-400 hover:text-red-600 hover:bg-red-50',
    outline: 'border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 shadow-sm',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1',
    md: 'px-4 py-2 text-sm gap-1.5',
    lg: 'px-5 py-2.5 text-sm gap-2',
  };

  if (variant === 'primary') {
    return (
      <button type={type} onClick={onClick} disabled={disabled}
        className={`${base} ${sizes[size]} ${variants[variant]}`}
        style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
        onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = 'linear-gradient(135deg, #4338ca, #4f46e5)'; }}
        onMouseLeave={e => { if (!disabled) e.currentTarget.style.background = 'linear-gradient(135deg, #4f46e5, #6366f1)'; }}
      >
        {children}
      </button>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]}`}>
      {children}
    </button>
  );
}

export function Modal({ title, onClose, children, width = 'max-w-md' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15, 10, 40, 0.45)', backdropFilter: 'blur(4px)' }}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${width} overflow-hidden`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">{title}</h2>
          <button onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors text-lg leading-none">
            ×
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Input({ type = 'text', value, onChange, placeholder, required, className = '', ...rest }) {
  return (
    <input
      type={type} value={value} onChange={onChange}
      placeholder={placeholder} required={required} {...rest}
      className={`w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-300
        focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all ${className}`}
    />
  );
}

export function Select({ value, onChange, required, children, className = '' }) {
  return (
    <select value={value} onChange={onChange} required={required}
      className={`w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800
        focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all ${className}`}>
      {children}
    </select>
  );
}

export function ErrBox({ msg }) {
  if (!msg) return null;
  return (
    <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-4">
      <div className="w-4 h-4 rounded-full bg-red-400 flex-shrink-0 mt-0.5 flex items-center justify-center">
        <span className="text-white text-[10px] font-bold">!</span>
      </div>
      <p className="text-red-600 text-sm">{msg}</p>
    </div>
  );
}

export function ModalFooter({ onClose, saving, submitLabel = 'บันทึก' }) {
  return (
    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100 mt-4">
      <Btn variant="outline" onClick={onClose}>ยกเลิก</Btn>
      <Btn type="submit" disabled={saving}>
        {saving
          ? <><span className="inline-block w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />กำลังบันทึก...</>
          : submitLabel}
      </Btn>
    </div>
  );
}

export function Badge({ label, color = 'gray' }) {
  const colors = {
    gray:   'bg-gray-100 text-gray-500 border-gray-200',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    teal:   'bg-teal-50 text-teal-600 border-teal-100',
    red:    'bg-red-50 text-red-500 border-red-100',
    amber:  'bg-amber-50 text-amber-600 border-amber-100',
    green:  'bg-emerald-50 text-emerald-600 border-emerald-100',
    violet: 'bg-violet-50 text-violet-600 border-violet-100',
    sky:    'bg-sky-50 text-sky-600 border-sky-100',
  };
  return (
    <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${colors[color]}`}>
      {label}
    </span>
  );
}

export function SearchInput({ value, onChange, placeholder = 'ค้นหา...' }) {
  return (
    <div className="relative">
      <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800
          placeholder-gray-300 focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all" />
    </div>
  );
}

export function EmptyState({ text, icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
        <span className="text-gray-300 text-2xl">{icon || '—'}</span>
      </div>
      <p className="text-sm text-gray-400">{text}</p>
    </div>
  );
}
