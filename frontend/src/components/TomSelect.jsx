import { useEffect, useRef } from 'react';
import TomSelect from 'tom-select';

// options: [{ value, label, sub? }]
// sub = secondary text shown to the right (e.g. student code, classroom name)

export function TomSelectSingle({
  options = [],
  value = '',
  onChange,
  placeholder = '-- เลือก --',
  required,
  disabled,
}) {
  const el  = useRef(null);
  const ts  = useRef(null);

  useEffect(() => {
    if (!el.current || ts.current) return;

    ts.current = new TomSelect(el.current, {
      valueField:   'value',
      labelField:   'label',
      searchField:  ['label', 'sub'],
      allowEmptyOption: true,
      placeholder,
      options: options.map(o => ({ ...o, value: String(o.value) })),
      items:   value ? [String(value)] : [],
      onChange: (v) => onChange(v),
      render: {
        option: (data, esc) =>
          `<div class="ts-row"><span>${esc(data.label)}</span>${data.sub ? `<span class="ts-sub">${esc(data.sub)}</span>` : ''}</div>`,
        item: (data, esc) =>
          `<div>${esc(data.label)}</div>`,
      },
    });

    return () => { ts.current?.destroy(); ts.current = null; };
  }, []);

  useEffect(() => {
    if (!ts.current) return;
    const mapped = options.map(o => ({ ...o, value: String(o.value) }));
    ts.current.clearOptions();
    mapped.forEach(o => ts.current.addOption(o));
    ts.current.refreshOptions(false);
  }, [options]);

  useEffect(() => {
    if (!ts.current) return;
    const next = value ? String(value) : '';
    if (ts.current.getValue() !== next) ts.current.setValue(next, true);
  }, [value]);

  return (
    <select ref={el} required={required} disabled={disabled} defaultValue={value || ''}>
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function TomSelectMulti({
  options = [],
  value = [],
  onChange,
  placeholder = 'เลือกได้หลายรายการ...',
  required,
}) {
  const el  = useRef(null);
  const ts  = useRef(null);

  useEffect(() => {
    if (!el.current || ts.current) return;

    ts.current = new TomSelect(el.current, {
      valueField:  'value',
      labelField:  'label',
      searchField: ['label', 'sub'],
      plugins:     ['remove_button', 'checkbox_options'],
      placeholder,
      options: options.map(o => ({ ...o, value: String(o.value) })),
      items:   (value || []).map(String),
      onChange: (items) => onChange(items),
      render: {
        option: (data, esc) =>
          `<div class="ts-row"><span>${esc(data.label)}</span>${data.sub ? `<span class="ts-sub">${esc(data.sub)}</span>` : ''}</div>`,
        item: (data, esc) =>
          `<div>${esc(data.label)}</div>`,
      },
    });

    return () => { ts.current?.destroy(); ts.current = null; };
  }, []);

  useEffect(() => {
    if (!ts.current) return;
    const mapped = options.map(o => ({ ...o, value: String(o.value) }));
    ts.current.clearOptions();
    mapped.forEach(o => ts.current.addOption(o));
    ts.current.refreshOptions(false);
  }, [options]);

  useEffect(() => {
    if (!ts.current) return;
    const next    = (value || []).map(String).sort();
    const current = [...ts.current.getValue()].sort();
    if (JSON.stringify(current) !== JSON.stringify(next)) ts.current.setValue(next, true);
  }, [value]);

  return (
    <select ref={el} multiple required={required}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}
