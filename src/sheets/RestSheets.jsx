import React, { useState, useMemo, useEffect } from 'react';
import { useApp, Sheet, FormSheet, Btn, IconBtn, Icon, Chip, Field, Seg, Pips, Unconf } from '../components/ui.jsx';
import { RollLine } from '../components/RollLine.jsx';
import { ABIL, ABN, SKILLS, DMG_TYPES, RECHARGE, ECON, SCHOOLS, SPELL_SRC, SPELL_LIB, WEAPONS, ARMORS, MASTERIES, pbFor } from '../rules/rules2024.js';
import { useExport } from './SettingsSheet.jsx';
import { sgn, uid, clone, derive, ITEM_TYPES, FEAT_CATS, TAGS, maxUses } from '../domain/index.js';
const fmtF = (dice, mod) => dice + (mod ? (mod > 0 ? '+' : '') + mod : '');

/* ---------------- Rests ---------------- */
export function rechargeList(S, D, kinds) {
  const L = D.L, out = [];
  const feats = [...D.feats.filter(f => f.active && f.uses), ...D.customFeats.filter(f => maxUses(f, L, D.P) != null)];
  for (const f of feats) {
    const u = S.used[f.id] || 0;
    if (u <= 0) continue;
    if (kinds.includes(f.recharge)) out.push({ n: f.name, d: `${u} Use(s) zurück`, fn: s => { s.used[f.id] = 0; } });
    else if (f.shortOne && kinds.includes('short') && !kinds.includes('long')) out.push({ n: f.name, d: '1 Use zurück', fn: s => { s.used[f.id] = Math.max(0, (s.used[f.id] || 0) - 1); } });
  }
  for (const sp of S.spells) if (sp.ownUses && kinds.includes(sp.ownUses.recharge) && (S.used['sp-' + sp.id] || 0) > 0) out.push({ n: sp.name, d: 'Uses zurück', fn: s => { s.used['sp-' + sp.id] = 0; } });
  for (const it of S.items) if (it.charges && kinds.includes(it.charges.recharge) && it.charges.used > 0) out.push({ n: it.name, d: `${it.charges.used} Charge(s) zurück`, fn: s => { s.items.find(x => x.id === it.id).charges.used = 0; } });
  return out;
}
export function ShortRestSheet({ onClose }) {
  const { S, D, upd, roll, toast } = useApp();
  const [spent, setSpent] = useState([]);
  const avail = D.hdTotal - S.c.hdUsed - spent.length;
  const heal = spent.reduce((a, r) => a + Math.max(0, r), 0);
  const list = rechargeList(S, D, ['short']);
  const unk = S.items.filter(i => i.charges?.recharge === 'unknown' && i.charges.used > 0);
  const spend = () => {
    if (avail <= 0) { toast('Keine Hit Dice übrig.'); return; }
    const r = roll([{ label: 'Hit Die', formula: fmtF('1d' + D.hdDie, D.conMod ?? 0) }], { label: 'Hit Die (Short Rest)', kind: 'heal', note: D.conMod == null ? 'CON-Mod nicht eingetragen – +0 gerechnet' : '' });
    if (r) setSpent(x => [...x, r.total]);
  };
  const done = () => {
    upd(s => { s.c.hdUsed += spent.length; if (s.c.hp.cur != null) s.c.hp.cur = Math.min(D.hpMax.v ?? Infinity, s.c.hp.cur + heal); list.forEach(x => x.fn(s)); });
    toast('Short Rest abgeschlossen.'); onClose();
  };
  return <Sheet title="Short Rest" onClose={onClose} foot={<><div className="sp" /><Btn k="ghost" onClick={onClose}>Abbrechen</Btn><Btn k="gold" icon="check" onClick={done}>Short Rest abschließen</Btn></>}>
    <div className="row gap"><span>Hit Dice: <b>{avail}</b>/{D.hdTotal} (d{D.hdDie}{D.conMod != null ? ' ' + sgn(D.conMod) : ''})</span><div className="sp" /><Btn k="em sm" icon="dice" onClick={spend} disabled={avail <= 0}>Spend Hit Die</Btn></div>
    {spent.length > 0 && <p>Gewürfelt: {spent.join(', ')} → <b>+{heal} HP</b></p>}
    {S.c.hp.cur == null && <p className="hint warn"><Icon n="warn" s={14} />Aktuelle HP nicht eingetragen – Heilung wird nicht angewendet.</p>}
    <h4>Übersicht der Änderungen</h4>
    <ul className="mini">
      <li>HP: {S.c.hp.cur ?? '—'} → {S.c.hp.cur == null ? '—' : Math.min(D.hpMax.v ?? Infinity, S.c.hp.cur + heal)}</li>
      <li>Hit Dice verbraucht: +{spent.length}</li>
      {list.map((x, i) => <li key={i}><b>{x.n}</b>: {x.d}</li>)}
      {list.length === 0 && <li className="muted">Keine Ressourcen mit Short-Rest-Recharge verbraucht.</li>}
    </ul>
    {unk.length > 0 && <p className="hint"><Icon n="info" s={14} />Unbestätigte Recharge: {unk.map(i => i.name).join(', ')} – wird nicht automatisch aufgefüllt.</p>}
  </Sheet>;
}
export function LongRestSheet({ onClose }) {
  const { S, D, upd, toast } = useApp();
  const [dawn, setDawn] = useState(false);
  const list = rechargeList(S, D, ['short', 'long']);
  const dawnL = rechargeList(S, D, ['dawn']);
  const unk = S.items.filter(i => i.charges?.recharge === 'unknown' && i.charges.used > 0);
  const slotsUsed = Object.values(S.slotsUsed).reduce((a, b) => a + b, 0);
  const done = () => {
    upd(s => {
      if (D.hpMax.v != null) s.c.hp.cur = D.hpMax.v;
      s.c.hdUsed = 0; s.slotsUsed = { 1: 0, 2: 0, 3: 0, 4: 0 }; s.used['d-breath'] = 0;
      s.c.death = { s: 0, f: 0 }; s.c.exhaustion = Math.max(0, s.c.exhaustion - 1); s.conc = null;
      s.turn = { action: false, bonus: false, reaction: false, move: false, sneak: false, steady: false, round: 1 };
      list.forEach(x => x.fn(s)); if (dawn) dawnL.forEach(x => x.fn(s));
    });
    toast('Long Rest abgeschlossen.'); onClose();
  };
  return <Sheet title="Long Rest" onClose={onClose} foot={<><div className="sp" /><Btn k="ghost" onClick={onClose}>Abbrechen</Btn><Btn k="gold" icon="moon" onClick={done}>Long Rest abschließen</Btn></>}>
    <h4>Übersicht der Änderungen (Regeln 2024)</h4>
    <ul className="mini">
      <li>HP: {S.c.hp.cur ?? '—'} → {D.hpMax.v ?? 'Max nicht eingetragen'}</li>
      <li>Hit Dice: alle {S.c.hdUsed} verbrauchten zurück</li>
      <li>Spell Slots: {slotsUsed} zurückgesetzt</li>
      {D.isDB && <li>Breath Weapon: {D.breath.used} Use(s) zurück</li>}
      <li>Exhaustion: {S.c.exhaustion} → {Math.max(0, S.c.exhaustion - 1)} · Death Saves & Concentration zurückgesetzt</li>
      {list.map((x, i) => <li key={i}><b>{x.n}</b>: {x.d}</li>)}
    </ul>
    {dawnL.length > 0 && <label className="tog"><input type="checkbox" checked={dawn} onChange={e => setDawn(e.target.checked)} /><span>Auch „Dawn“-Ressourcen auffüllen ({dawnL.map(x => x.n).join(', ')})</span><em>Nur wenn tatsächlich die Morgendämmerung erreicht ist.</em></label>}
    {unk.length > 0 && <p className="hint"><Icon n="info" s={14} />Recharge unbestätigt: {unk.map(i => i.name).join(', ')}. Charges hier manuell im Inventory zurücksetzen, wenn der DM es bestätigt.</p>}
  </Sheet>;
}

/* ---------------- Level-up ---------------- */
export function LevelUpSheet({ onClose }) {
  const { S, D, upd, roll, toast } = useApp();
  const ex = useExport();
  const [to, setTo] = useState(Math.min(20, S.c.level + 1));
  const N = useMemo(() => derive({ ...S, c: { ...S.c, level: to } }), [S, to]);
  const [hpMode, setHpMode] = useState('fixed');
  const [hpRoll, setHpRoll] = useState(null);
  const [manual, setManual] = useState('');
  const [clearOv, setClearOv] = useState({});
  const up = to > S.c.level;
  const con = D.conMod;
  const per = hpMode === 'fixed' ? D.hdDie / 2 + 1 + (con ?? 0) : hpMode === 'roll' ? hpRoll : (manual === '' ? null : +manual);
  const levels = to - S.c.level;
  const gain = up && per != null ? (hpMode === 'roll' ? per : per * levels) : 0;
  const newFeats = N.feats.filter(f => f.lvl > S.c.level && f.lvl <= to);
  const ovKeys = Object.keys(S.c.ov).filter(k => ['pb', 'sneak', 'spellAtk', 'spellDC', 'breathDC', 'breathUses', 'hpMax', 'speed', 'ac'].includes(k));
  const rows = [
    ['Proficiency Bonus', sgn(D.pb.v), sgn(pbFor(to)), D.pb.ov],
    ['Hit Dice', D.hdTotal + 'd' + D.hdDie, to + 'd' + D.hdDie],
    ['Sneak Attack', D.sneak.v + 'd6', Math.ceil(to / 2) + 'd6', D.sneak.ov],
    D.isDB && ['Breath Weapon', D.breath.dice + ' · ' + D.breath.max + ' Uses', N.breath.dice + ' · ' + N.breath.max + ' Uses'],
    D.isAT || N.isAT ? ['Spell Slots', D.slots.map(s => 'L' + s.l + '×' + s.max).join(' ') || '—', N.slots.map(s => 'L' + s.l + '×' + s.max).join(' ') || '—'] : null,
    D.isAT || N.isAT ? ['Cantrips / Vorbereitet', D.cantripMax + ' / ' + D.prepMax, N.cantripMax + ' / ' + N.prepMax] : null,
  ].filter(Boolean);
  const apply = () => {
    upd(s => {
      s.c.level = to;
      if (up && gain && s.c.hp.max != null && s.c.ov.hpMax == null) { s.c.hp.max += gain; if (s.c.hp.cur != null) s.c.hp.cur += gain; }
      Object.entries(clearOv).forEach(([k, v]) => { if (v) delete s.c.ov[k]; });
      if (to < 6 && s.c.expertise.length > 2) { /* nichts automatisch entfernen */ }
    });
    toast('Level ' + to + ' übernommen.'); onClose();
  };
  return <Sheet title="Level-up" onClose={onClose} wide foot={<><div className="sp" /><Btn k="ghost" onClick={onClose}>Abbrechen</Btn><Btn k="gold" icon="up" onClick={apply}>Level {to} übernehmen</Btn></>}>
    <div className="hint warn"><Icon n="download" s={14} />Empfehlung: Sichere vor dem Level-up ein Backup.<div className="sp" /><Btn k="sm" icon="download" onClick={() => ex.char()}>Charakter-Backup</Btn></div>
    <div className="row gap"><span className="lbl">Neues Level</span><IconBtn n="minus" label="Level runter" onClick={() => setTo(x => Math.max(1, x - 1))} /><b className="big">{to}</b><IconBtn n="plus" label="Level hoch" onClick={() => setTo(x => Math.min(20, x + 1))} /><span className="muted sm">aktuell {S.c.level}</span></div>
    <table className="cmp"><thead><tr><th>Wert</th><th>Jetzt</th><th>Neu</th></tr></thead><tbody>
      {rows.map(([a, b, c, ov]) => <tr key={a} className={b !== c ? 'chg' : ''}><td>{a}{ov && <span className="bdg ov">OV</span>}</td><td>{b}</td><td>{c}</td></tr>)}
    </tbody></table>
    {up && <>
      <h4>Hit Points</h4>
      <Seg value={hpMode} onChange={setHpMode} opts={[['fixed', 'Fest (' + (D.hdDie / 2 + 1) + ' + CON)'], ['roll', 'Würfeln (1d' + D.hdDie + ' + CON)'], ['manual', 'Manuell']]} />
      {hpMode === 'roll' && <Btn k="sm" icon="dice" onClick={() => { let t = 0; for (let i = 0; i < levels; i++) { const r = roll([{ label: 'HP', formula: fmtF('1d' + D.hdDie, con ?? 0) }], { label: 'Level-up HP (' + (S.c.level + i + 1) + ')', kind: 'heal' }); t += Math.max(1, r?.total || 1); } setHpRoll(t); }}>Würfeln</Btn>}
      {hpMode === 'manual' && <Field label="HP-Zuwachs gesamt"><input type="number" value={manual} onChange={e => setManual(e.target.value)} /></Field>}
      <p className="sm">{S.c.hp.max == null ? 'Max HP nicht eingetragen – kein automatischer Zuwachs.' : S.c.ov.hpMax != null ? 'Max-HP-Override aktiv – wird nicht verändert.' : `Max HP ${S.c.hp.max} → ${S.c.hp.max + gain}`}{con == null ? ' · CON-Mod unbekannt (+0 gerechnet)' : ''}</p>
    </>}
    <h4>Neue Features</h4>
    {newFeats.length ? <ul className="mini">{newFeats.map(f => <li key={f.id}><b>{f.name}</b> <Chip>{f.origin} L{f.lvl}</Chip> {f.desc}</li>)}</ul> : <p className="muted">{up ? 'Keine neuen Class-, Subclass- oder Species-Features.' : 'Level-down: Features ab höherem Level werden ausgeblendet, nichts wird gelöscht.'}</p>}
    {newFeats.some(f => /asi/.test(f.id) || f.id === 'r-boon') && <p className="hint"><Icon n="star" s={14} />ASI oder Feat wählen: Ability Scores im Overview anpassen oder ein Feat im Features-Tab anlegen.</p>}
    {N.isAT && (N.cantripMax > D.cantripMax || N.prepMax > D.prepMax) && <p className="hint"><Icon n="spells" s={14} />Neue Spells verfügbar: {N.cantripMax - D.cantripMax > 0 ? N.cantripMax - D.cantripMax + ' Cantrip(s), ' : ''}{N.prepMax - D.prepMax} vorbereiteter Spell(s). Du darfst außerdem einen vorbereiteten Spell austauschen.</p>}
    {ovKeys.length > 0 && <><h4>Manuelle Overrides</h4><p className="sm muted">Werden nicht überschrieben. Nur mit Bestätigung entfernen:</p>
      {ovKeys.map(k => <label key={k} className="tog"><input type="checkbox" checked={!!clearOv[k]} onChange={e => setClearOv(o => ({ ...o, [k]: e.target.checked }))} /><span>Override „{k}“ ({S.c.ov[k]}) entfernen</span></label>)}</>}
    {S.feats.length > 0 && <p className="hint"><Icon n="info" s={14} />Homebrew-Einträge bleiben unverändert. Skalierungen mit {'{L}'} oder {'{PB}'} passen sich automatisch an.</p>}
  </Sheet>;
}

