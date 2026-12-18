import React, { useState, useEffect, useRef } from 'react';
import { sgn } from '../domain/util.js';
export { Ctx, useApp } from '../context/AppContext.js';


const P = {
  overview: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5',
  combat: 'M14.5 4.5 20 4l-.5 5.5L9 20l-5-5zM6 14l4 4M4 20l2-2',
  spells: 'M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9zM5 16l.6 1.4L7 18l-1.4.6L5 20l-.6-1.4L3 18l1.4-.6z',
  features: 'M5 4h11l3 3v13H5zM9 9h6M9 13h6M9 17h4',
  inventory: 'M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2',
  journal: 'M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2zM6 19a2 2 0 0 1 2-2h11M10 7h5',
  dice: 'M12 2.5l8.5 5v9L12 21.5l-8.5-5v-9zM12 2.5v6.5M3.5 7.5 12 9l8.5-1.5M12 9l-5 8h10z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7 7 0 0 1-1.8 1l-.3 2h-4l-.3-2a7 7 0 0 1-1.8-1l-1.9.7-2-3.4 1.6-1.2a7 7 0 0 1 0-3L3 9.3l2-3.4 1.9.7a7 7 0 0 1 1.8-1L9 3.6h4l.3 2a7 7 0 0 1 1.8 1l1.9-.7 2 3.4-1.6 1.2a7 7 0 0 1 0 3z',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
  shield: 'M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
  run: 'M13 4.5a1.5 1.5 0 1 0 0-.01M9 21l2.5-6.5L14 17v4M6 11l3.5-3.5H14l2.5 3.5 3 1M11.5 14.5 10 8',
  flame: 'M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.6 3.8-8.8 1.6 1.4 2.2 3 2.2 4.5 1.2-.8 2-2.2 2-3.8 2.5 2.1 5 5 5 8.1 0 3.6-2.6 6.2-6.5 6.2z',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  cup: 'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v3M12 2.5v3',
  up: 'M12 19V5M5 12l7-7 7 7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  x: 'M6 6l12 12M18 6 6 18',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  check: 'M5 12.5 10 17 19 7',
  chev: 'M9 6l6 6-6 6',
  hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7s-5-2-6.5-4.5L3 13.5a1.5 1.5 0 0 1 2.5-1.5L8 14',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  ring: 'M12 21a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM9 8 7.5 4.5h9L15 8',
  star: 'M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.9z',
  skull: 'M12 3a8 8 0 0 0-8 8c0 2.5 1.2 4.3 3 5.4V20h10v-3.6c1.8-1.1 3-2.9 3-5.4a8 8 0 0 0-8-8zM9 12.5a1 1 0 1 0 0-.01M15 12.5a1 1 0 1 0 0-.01M10 20v-2M14 20v-2',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  download: 'M12 4v11M7 10l5 5 5-5M4 20h16',
  upload: 'M12 20V9M7 14l5-5 5 5M4 4h16',
  share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  next: 'M5 5l8 7-8 7zM15 5v14',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.01',
  warn: 'M12 3 2 20h20zM12 10v5M12 17.5v.01',
  cloud: 'M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 8.5a4.5 4.5 0 0 1-.5 9.5z',
  book: 'M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h13v-4',
};
export function Icon({ n, s = 20, c }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c || 'currentColor'} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n] || P.info} /></svg>;
}

export const Btn = ({ children, k = '', icon, ...p }) => (
  <button type="button" className={'btn ' + k} {...p}>{icon && <Icon n={icon} s={17} />}{children}</button>
);
export const IconBtn = ({ n, label, k = '', ...p }) => (
  <button type="button" className={'ibtn ' + k} aria-label={label} title={label} {...p}><Icon n={n} s={18} /></button>
);
export const Chip = ({ children, k = '', ...p }) => <span className={'chip ' + k} {...p}>{children}</span>;
export const Badge = ({ v }) => {
  if (!v) return null;
  if (v.ov) return <span className="bdg ov" title={'Manueller Override (berechnet: ' + (v.calc ?? '—') + ')'}>OV</span>;
  if (v.conf != null && v.v != null) return v.conf === v.v ? <span className="bdg ok" title="Mit bestätigtem Wert identisch">✓</span> : <span className="bdg bad" title={'Bestätigt war ' + sgn(v.conf)}>≠</span>;
  return null;
};

export function Card({ title, icon, right, children, k = '', id, fold, open: o0 = true, sum }) {
  const [o, setO] = useState(o0);
  if (fold) return <section className={'card fold ' + k + (o ? ' open' : '')} id={id}>
    <header className="ch"><button type="button" className="fbtn" aria-expanded={o} onClick={() => setO(x => !x)}>{icon && <Icon n={icon} s={16} />}<h3>{title}</h3>{!o && sum && <span className="sum">{sum}</span>}<span className="sp" /><span className="chev"><Icon n="chev" s={16} /></span></button>{o && right}</header>
    {o && children}
  </section>;
  return <section className={'card ' + k} id={id}>
    {(title || right) && <header className="ch">{icon && <Icon n={icon} s={16} />}<h3>{title}</h3><div className="sp" />{right}</header>}
    {children}
  </section>;
}

export function Pips({ max, used, onToggle, k = '' }) {
  if (max == null) return null;
  const arr = Array.from({ length: Math.min(max, 20) }, (_, i) => i < max - used);
  return <span className={'pips ' + k}>{arr.map((on, i) => <button type="button" key={i} className={'pip' + (on ? ' on' : '')} aria-label={on ? 'Verfügbar – benutzen' : 'Verbraucht – zurückholen'} onClick={() => onToggle && onToggle(on ? 1 : -1)} />)}</span>;
}

export function Sheet({ title, onClose, children, foot, wide }) {
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [onClose]);
  return <div className="ov-bg" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div className={'sheet' + (wide ? ' wide' : '')} role="dialog" aria-label={title}>
      <header className="sh-h"><h2>{title}</h2><IconBtn n="x" label="Schließen" onClick={onClose} /></header>
      <div className="sh-b">{children}</div>
      {foot && <footer className="sh-f">{foot}</footer>}
    </div>
  </div>;
}

export function Field({ label, children, hint, k = '' }) {
  return <label className={'fld ' + k}><span className="fl">{label}</span>{children}{hint && <span className="fh">{hint}</span>}</label>;
}

// Generisches Formular: fields [{k,label,type:'text'|'num'|'area'|'sel'|'bool',opts,hint}]
export function FormSheet({ title, fields, value, onOk, onClose, okLabel = 'Speichern', extra, danger }) {
  const [v, setV] = useState(() => ({ ...value }));
  const set = (k, x) => setV(o => ({ ...o, [k]: x }));
  const submit = e => { e?.preventDefault(); onOk(v); onClose(); };
  return <Sheet title={title} onClose={onClose} foot={<>
    {danger}<div className="sp" /><Btn k="ghost" onClick={onClose}>Abbrechen</Btn><Btn k="gold" icon="check" onClick={submit}>{okLabel}</Btn></>}>
    <form onSubmit={submit} className="form">
      {fields.map(f => {
        if (f.show && !f.show(v)) return null;
        const id = 'f-' + f.k;
        const val = v[f.k] ?? '';
        let input;
        if (f.type === 'area') input = <textarea id={id} rows={f.rows || 4} value={val} onChange={e => set(f.k, e.target.value)} />;
        else if (f.type === 'sel') input = <select id={id} value={val} onChange={e => set(f.k, e.target.value)}>{Object.entries(f.opts).map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>;
        else if (f.type === 'bool') return <label key={f.k} className="tog"><input id={id} type="checkbox" checked={!!v[f.k]} onChange={e => set(f.k, e.target.checked)} /><span>{f.label}</span>{f.hint && <em>{f.hint}</em>}</label>;
        else if (f.type === 'num') input = <input id={id} type="number" inputMode="numeric" value={val} placeholder={f.ph ?? 'nicht eingetragen'} onChange={e => set(f.k, e.target.value === '' ? null : +e.target.value)} />;
        else input = <input id={id} type="text" value={val} placeholder={f.ph || ''} onChange={e => set(f.k, e.target.value)} />;
        return <Field key={f.k} label={f.label} hint={f.hint} k={f.half ? 'half' : ''}>{input}</Field>;
      })}
      {extra}
      <button type="submit" hidden />
    </form>
  </Sheet>;
}

export function Seg({ value, opts, onChange, k = '' }) {
  return <div className={'seg ' + k} role="tablist">{opts.map(([v, l]) => <button type="button" role="tab" aria-selected={value === v} key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>)}</div>;
}

export function Unk({ children = 'nicht eingetragen' }) { return <span className="unk">{children}</span>; }
export function Unconf({ children = 'unbestätigt' }) { return <span className="bdg uc">{children}</span>; }

export function useLongPress(cb) {
  const t = useRef();
  return { onPointerDown: () => { t.current = setTimeout(cb, 550); }, onPointerUp: () => clearTimeout(t.current), onPointerLeave: () => clearTimeout(t.current) };
}
