import React, { useState, useMemo, useEffect } from 'react';
import { useApp, Sheet, FormSheet, Btn, IconBtn, Icon, Chip, Field, Seg, Pips, Unconf } from '../components/ui.jsx';
import { RollLine } from '../components/RollLine.jsx';
import { ABIL, ABN, SKILLS, DMG_TYPES, RECHARGE, ECON, SCHOOLS, SPELL_SRC, SPELL_LIB, WEAPONS, ARMORS, MASTERIES, pbFor } from '../rules/rules2024.js';
import { sgn, uid, clone, derive, ITEM_TYPES, FEAT_CATS, TAGS, maxUses } from '../domain/index.js';
import { SECT } from '../views/Journal.jsx';

/* ---------------- Charakter-Editoren ---------------- */
export function OverrideSheet({ onClose, k, label, calc }) {
  const { S, upd } = useApp();
  const key = k;
  return <FormSheet title={label + ' – Override'} value={{ v: S.c.ov[key] ?? null }} onClose={onClose} fields={[{ k: 'v', label: 'Manueller Wert (leer = automatisch)', type: 'num', ph: 'automatisch', hint: 'Berechnet: ' + (calc?.calc ?? calc?.v ?? '—') + (calc?.src ? ' · ' + calc.src : '') + '. Overrides werden mit „OV“ gekennzeichnet.' }]}
    onOk={v => upd(s => { if (v.v == null) delete s.c.ov[key]; else s.c.ov[key] = v.v; })} />;
}

export function AbilitiesSheet({ onClose }) {
  const { S, upd } = useApp();
  const v0 = {};
  ABIL.forEach(([k]) => { v0[k + '_s'] = S.c.abil[k].score; v0[k + '_m'] = S.c.abil[k].mod; v0[k + '_p'] = !!S.c.saveProf[k]; });
  const F = ABIL.flatMap(([k, en, ab]) => [
    { k: k + '_s', label: en + ' Score', type: 'num', half: true }, { k: k + '_m', label: ab + ' Mod (falls Score unbekannt)', type: 'num', half: true },
    { k: k + '_p', label: ab + ' Saving Throw Proficiency', type: 'bool' },
  ]);
  return <FormSheet title="Ability Scores" fields={F} value={v0} onClose={onClose} onOk={v => upd(s => { ABIL.forEach(([k]) => { s.c.abil[k].score = v[k + '_s']; s.c.abil[k].mod = v[k + '_m']; s.c.saveProf[k] = !!v[k + '_p']; }); })}
    extra={<p className="hint"><Icon n="info" s={14} />Ist ein Score eingetragen, wird der Modifier daraus berechnet. Kennst du nur den Modifier (z. B. aus bestätigten Skills oder Saves), trage ihn rechts ein.</p>} />;
}
export function SkillsSheet({ onClose }) {
  const { S, D, upd } = useApp();
  const [v, setV] = useState(() => Object.fromEntries(SKILLS.map(([k]) => [k, { p: S.c.skills[k]?.p, ov: S.c.ov['skill.' + k] ?? '' }])));
  const save = () => { upd(s => { SKILLS.forEach(([k]) => { s.c.skills[k].p = v[k].p; if (v[k].ov === '' || v[k].ov == null) delete s.c.ov['skill.' + k]; else s.c.ov['skill.' + k] = +v[k].ov; }); s.c.expertise = SKILLS.filter(([k]) => v[k].p === 2).map(([k]) => k); }); onClose(); };
  return <Sheet title="Skills" onClose={onClose} foot={<><div className="sp" /><Btn k="ghost" onClick={onClose}>Abbrechen</Btn><Btn k="gold" icon="check" onClick={save}>Speichern</Btn></>}>
    <ul className="skedit">{SKILLS.map(([k, en, ab]) => <li key={k}>
      <span>{en}<small>{ab.toUpperCase()} · berechnet {sgn(D.skills[k].ov ? D.skills[k].calc : D.skills[k].v)}</small></span>
      <select aria-label={en + ' Proficiency'} value={v[k].p == null ? 'u' : v[k].p} onChange={e => { const x = e.target.value; setV(o => ({ ...o, [k]: { ...o[k], p: x === 'u' ? null : +x } })); }}>
        <option value="u">Unbekannt</option><option value="0">Keine</option><option value="1">Proficient</option><option value="2">Expertise</option></select>
      <input aria-label={en + ' Override'} type="number" placeholder="auto" value={v[k].ov} onChange={e => setV(o => ({ ...o, [k]: { ...o[k], ov: e.target.value } }))} />
    </li>)}</ul>
    <p className="hint"><Icon n="info" s={14} />Override nutzen, wenn ein Wert bestätigt ist, die zugrunde liegende Ability aber noch fehlt.</p>
  </Sheet>;
}
export const listTxt = l => l.map(x => x.n + (x.src ? ' | ' + x.src : '')).join('\n');
export const txtList = t => t.split('\n').map(x => x.trim()).filter(Boolean).map(x => { const [n, src] = x.split('|').map(y => y.trim()); return { id: uid('l'), n, src: src || '' }; });
export function DefensesSheet({ onClose }) {
  const { S, upd } = useApp();
  return <FormSheet title="Resistances & Immunities" value={{ r: listTxt(S.c.resist), i: listTxt(S.c.immun) }} onClose={onClose}
    fields={[{ k: 'r', label: 'Zusätzliche Resistances (eine pro Zeile, „Typ | Quelle“)', type: 'area', hint: 'Acid Resistance kommt automatisch von Dragonborn.' }, { k: 'i', label: 'Immunities (eine pro Zeile)', type: 'area' }]}
    onOk={v => upd(s => { s.c.resist = txtList(v.r); s.c.immun = txtList(v.i); })} />;
}
export function ProfsSheet({ onClose }) {
  const { S, upd } = useApp();
  return <FormSheet title="Languages, Tools & Training" value={{ l: listTxt(S.c.langs), t: listTxt(S.c.tools), p: S.c.profs }} onClose={onClose}
    fields={[{ k: 'l', label: 'Languages („Name | Quelle“, eine pro Zeile)', type: 'area' }, { k: 't', label: 'Tool Proficiencies', type: 'area' }, { k: 'p', label: 'Armor & Weapon Training', type: 'area', rows: 2 }]}
    onOk={v => upd(s => { s.c.langs = txtList(v.l); s.c.tools = txtList(v.t); s.c.profs = v.p; })} />;
}
export function FlavorSheet({ onClose }) {
  const { S, upd } = useApp();
  const fl = S.c.flavor;
  return <FormSheet title="Personality & Appearance" value={{ ...fl, background: S.c.background, alignment: S.c.alignment, player: S.c.player }} onClose={onClose}
    fields={[{ k: 'background', label: 'Background', half: true }, { k: 'alignment', label: 'Alignment', half: true }, { k: 'player', label: 'Spieler:in' },
      { k: 'traits', label: 'Personality Traits', type: 'area', rows: 2 }, { k: 'ideals', label: 'Ideals', type: 'area', rows: 2 }, { k: 'bonds', label: 'Bonds', type: 'area', rows: 2 }, { k: 'flaws', label: 'Flaws', type: 'area', rows: 2 },
      { k: 'age', label: 'Alter', half: true }, { k: 'height', label: 'Größe', half: true }, { k: 'weight', label: 'Gewicht', half: true }, { k: 'eyes', label: 'Augenfarbe', half: true },
      { k: 'skin', label: 'Haut-/Schuppenfarbe', half: true }, { k: 'hair', label: 'Haare/Hörner', half: true }, { k: 'appearance', label: 'Aussehen', type: 'area', rows: 2 }, { k: 'allies', label: 'Verbündete & Organisationen', type: 'area', rows: 2 }]}
    onOk={v => upd(s => { const { background, alignment, player, ...rest } = v; s.c.background = background; s.c.alignment = alignment; s.c.player = player; s.c.flavor = { ...s.c.flavor, ...rest }; })} />;
}
export function MoneySheet({ onClose }) {
  const { S, upd } = useApp();
  return <FormSheet title="Currency" value={{ ...S.money }} onClose={onClose} fields={[['pp', 'Platinum (PP)'], ['gp', 'Gold (GP)'], ['ep', 'Electrum (EP)'], ['sp', 'Silver (SP)'], ['cp', 'Copper (CP)']].map(([k, l]) => ({ k, label: l, type: 'num', half: true }))}
    onOk={v => upd(s => { s.money = v; })} />;
}
export function PortraitSheet({ onClose }) {
  const { portrait, setPortrait, toast } = useApp();
  const onFile = f => {
    if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const s = 320, cv = document.createElement('canvas'); cv.width = cv.height = s;
      const r = Math.max(s / img.width, s / img.height), w = img.width * r, h = img.height * r;
      cv.getContext('2d').drawImage(img, (s - w) / 2, (s - h) / 2, w, h);
      setPortrait(cv.toDataURL('image/jpeg', 0.82)); URL.revokeObjectURL(url); onClose();
    };
    img.onerror = () => toast('Bild konnte nicht gelesen werden.');
    img.src = url;
  };
  return <Sheet title="Character Portrait" onClose={onClose}>
    {portrait && <img className="pv" src={portrait} alt="Aktuelles Portrait" />}
    <label className="btn gold file"><Icon n="upload" s={17} />Bild wählen<input type="file" accept="image/*" onChange={e => onFile(e.target.files[0])} /></label>
    {portrait && <Btn k="ghost red" icon="trash" onClick={() => { setPortrait(''); onClose(); }}>Entfernen</Btn>}
    <p className="hint">Das Bild wird verkleinert und mit deinem Charakter gespeichert.</p>
  </Sheet>;
}
export function JournalEditSheet({ onClose, sec, entry, isNew }) {
  const { upd, open } = useApp();
  const title = (SECT.find(s => s[0] === sec) || [])[2];
  const danger = !isNew ? <Btn k="ghost red sm" icon="trash" onClick={() => open('confirm', { title: 'Eintrag löschen?', text: entry.title || 'Ohne Titel', ok: 'Löschen', fn: () => { upd(s => { s.j[sec] = s.j[sec].filter(e => e.id !== entry.id); }); onClose(); } })}>Löschen</Btn> : null;
  return <FormSheet title={title} value={entry} danger={danger} onClose={onClose}
    fields={[{ k: 'title', label: 'Titel' }, { k: 'date', label: 'Datum', half: true }, { k: 'tag', label: sec === 'npcs' ? 'Rolle / Ort' : 'Tag', half: true },
      { k: 'status', label: 'Status', type: 'sel', opts: { offen: 'Offen', aktiv: 'Aktiv', erledigt: 'Erledigt', gescheitert: 'Gescheitert' }, show: () => sec === 'quests' },
      { k: 'body', label: 'Notizen', type: 'area', rows: 10 }]}
    onOk={v => upd(s => { const l = s.j[sec] || (s.j[sec] = []); const i = l.findIndex(e => e.id === v.id); i >= 0 ? (l[i] = v) : l.unshift(v); })} />;
}
export function ConfirmSheet({ onClose, title, text, ok = 'OK', fn }) {
  return <Sheet title={title} onClose={onClose} foot={<><div className="sp" /><Btn k="ghost" onClick={onClose}>Abbrechen</Btn><Btn k="red" onClick={() => { fn(); onClose(); }}>{ok}</Btn></>}><p>{text}</p></Sheet>;
}

