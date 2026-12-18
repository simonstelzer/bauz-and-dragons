import React, { useState, useMemo, useEffect } from 'react';
import { useApp, Sheet, FormSheet, Btn, IconBtn, Icon, Chip, Field, Seg, Pips, Unconf } from '../components/ui.jsx';
import { RollLine } from '../components/RollLine.jsx';
import { ABIL, ABN, SKILLS, DMG_TYPES, RECHARGE, ECON, SCHOOLS, SPELL_SRC, SPELL_LIB, WEAPONS, ARMORS, MASTERIES, pbFor } from '../rules/rules2024.js';
import { sgn, uid, clone, derive, ITEM_TYPES, FEAT_CATS, TAGS, maxUses } from '../domain/index.js';
import { weaponStats } from '../views/Combat.jsx';
import { blankItem } from './ItemSheets.jsx';
const fmtF = (dice, mod) => dice + (mod ? (mod > 0 ? '+' : '') + mod : '');

/* ---------------- HP ---------------- */
export function HpSheet({ onClose, mode: m0 = 'dmg' }) {
  const { S, D, upd, roll, toast } = useApp();
  const [mode, setMode] = useState(m0);
  const [amt, setAmt] = useState('');
  const [type, setType] = useState('');
  const [res, setRes] = useState(false);
  const hp = S.c.hp, max = D.hpMax.v;
  const [form, setForm] = useState({ max: hp.max, cur: hp.cur, temp: hp.temp });
  useEffect(() => { setRes(!!type && D.resist.some(r => r.n.toLowerCase() === type.toLowerCase())); }, [type]);
  const apply = () => {
    const n = Math.max(0, Math.floor(+amt || 0));
    if (mode === 'set') { upd(s => { s.c.hp.max = form.max; s.c.hp.cur = form.cur ?? form.max; s.c.hp.temp = form.temp || 0; }); onClose(); return; }
    if (!n) return;
    if (hp.cur == null && mode !== 'temp') { toast('Bitte zuerst aktuelle und maximale HP eintragen.'); setMode('set'); return; }
    if (mode === 'dmg') {
      const d = res ? Math.floor(n / 2) : n;
      upd(s => {
        const h = s.c.hp; let rest = d;
        const t = Math.min(h.temp || 0, rest); h.temp -= t; rest -= t;
        h.cur = Math.max(0, h.cur - rest);
      });
      if (S.conc) toast(`Concentration: CON-Save DC ${Math.min(30, Math.max(10, Math.floor(d / 2)))}`);
      else toast(`${d} Damage${res ? ' (Resistance, halbiert)' : ''}`);
    } else if (mode === 'heal') {
      upd(s => { const h = s.c.hp; h.cur = Math.min(max ?? Infinity, (h.cur || 0) + n); if (h.cur > 0) s.c.death = { s: 0, f: 0 }; });
    } else if (mode === 'temp') {
      upd(s => { s.c.hp.temp = Math.max(s.c.hp.temp || 0, n); });
      if (hp.temp && n < hp.temp) toast('Temp HP stapeln nicht – höherer Wert behalten.');
    }
    onClose();
  };
  return <Sheet title="Hit Points" onClose={onClose} foot={<><div className="sp" /><Btn k="ghost" onClick={onClose}>Abbrechen</Btn><Btn k={mode === 'dmg' ? 'red' : 'em'} icon="check" onClick={apply}>Anwenden</Btn></>}>
    <div className="hpnow"><b>{hp.cur ?? '—'}</b> / {max ?? '—'} {hp.temp ? <span className="tmp">+{hp.temp} temp</span> : null}</div>
    <Seg value={mode} onChange={setMode} opts={[['dmg', 'Damage'], ['heal', 'Healing'], ['temp', 'Temp HP'], ['set', 'Werte setzen']]} />
    {mode !== 'set' ? <form className="form" onSubmit={e => { e.preventDefault(); apply(); }}>
      <Field label="Menge"><input id="hp-amt" type="number" inputMode="numeric" autoFocus value={amt} onChange={e => setAmt(e.target.value)} /></Field>
      {mode === 'dmg' && <>
        <Field label="Damage Type (optional)"><select id="hp-type" value={type} onChange={e => setType(e.target.value)}><option value="">—</option>{DMG_TYPES.map(t => <option key={t}>{t}</option>)}</select></Field>
        <label className="tog"><input type="checkbox" checked={res} onChange={e => setRes(e.target.checked)} /><span>Resistance anwenden (halbieren)</span></label>
        <p className="hint">Damage zieht zuerst Temp HP ab.{S.conc ? ' Bei Concentration folgt ein CON-Save-Hinweis.' : ''}</p>
      </>}
      <div className="quick">{[1, 2, 3, 4, 5, 6, 8, 10].map(n => <button type="button" key={n} className="chip" onClick={() => setAmt(String((+amt || 0) + n))}>+{n}</button>)}</div>
    </form> : <form className="form" onSubmit={e => { e.preventDefault(); apply(); }}>
      <Field label="Maximum HP" hint="Noch nicht eingetragen, falls leer. Nicht erfunden."><input id="hp-max" type="number" value={form.max ?? ''} onChange={e => setForm(f => ({ ...f, max: e.target.value === '' ? null : +e.target.value }))} /></Field>
      <Field label="Current HP"><input id="hp-cur" type="number" value={form.cur ?? ''} onChange={e => setForm(f => ({ ...f, cur: e.target.value === '' ? null : +e.target.value }))} /></Field>
      <Field label="Temporary HP"><input id="hp-temp" type="number" value={form.temp ?? 0} onChange={e => setForm(f => ({ ...f, temp: +e.target.value || 0 }))} /></Field>
    </form>}
  </Sheet>;
}

/* ---------------- Attack ---------------- */
export function AttackSheet({ onClose, itemId, offhand }) {
  const { S, D, upd, roll, toast } = useApp();
  const it = S.items.find(i => i.id === itemId);
  const ws = it ? weaponStats(it, D, S) : null;
  const [adv, setAdv] = useState(S.turn.steady ? 1 : 0);
  const [sneak, setSneak] = useState(false);
  const [off, setOff] = useState(!!offhand);
  const [extra, setExtra] = useState('');
  const [atkR, setAtkR] = useState(null);
  const [crit, setCrit] = useState(false);
  if (!it) return <Sheet title="Attack" onClose={onClose}><p>Weapon nicht gefunden.</p></Sheet>;
  const sneakUsed = S.turn.sneak;
  const sneakBlock = !ws.sneakOk ? 'Nur mit Finesse- oder Ranged-Weapons.' : sneakUsed ? 'In diesem Turn bereits genutzt (einmal pro Turn).' : adv < 0 ? 'Mit Disadvantage nicht möglich.' : '';
  const doAtk = () => {
    if (S.c.settings.tracking && !off) upd(s => { s.turn.action = true; if (s.turn.steady) s.turn.steady = false; });
    if (off && S.c.settings.tracking) upd(s => { s.turn.bonus = true; });
    const r = roll([{ label: 'd20', formula: fmtF('1d20', ws.atk ?? 0) }], { label: 'Attack: ' + it.name, kind: 'attack', d20: true, adv, note: ws.atk == null ? 'Ability-Modifier unbekannt – nur d20.' : (ws.mastery ? 'Mastery ' + ws.mastery + ': ' + MASTERIES[ws.mastery] : '') });
    if (r) { setAtkR(r); setCrit(r.nat === 20); }
  };
  const doDmg = () => {
    const dm = off ? Math.min(0, ws.dmgMod ?? 0) : (ws.dmgMod ?? 0);
    const parts = [{ label: it.weapon.dtype || 'Weapon', formula: fmtF(it.weapon.dmg, dm) }];
    if (sneak && !sneakBlock) parts.push({ label: 'Sneak Attack', formula: D.sneak.v + 'd6' });
    if (extra) parts.push({ label: 'Extra', formula: extra });
    const r = roll(parts, { label: 'Damage: ' + it.name + (crit ? ' (Critical)' : ''), kind: 'damage', crit });
    if (r && sneak && !sneakBlock) upd(s => { s.turn.sneak = true; });
  };
  return <Sheet title={'Attack · ' + it.name} onClose={onClose}>
    <div className="atkinfo"><span className="q atk">{sgn(ws.atk)}<small>Hit</small></span><span className="q dmg">{it.weapon.dmg}{ws.dmgMod && !off ? sgn(ws.dmgMod) : ''}<small>{it.weapon.dtype}</small></span><span className="muted sm">{ABN[ws.ab]} · {ws.range}{ws.mastery ? ' · Mastery ' + ws.mastery : ''}</span></div>
    <Seg value={adv} onChange={setAdv} opts={[[-1, 'Disadvantage'], [0, 'Normal'], [1, 'Advantage']]} />
    {S.turn.steady && <p className="hint"><Icon n="eye" s={14} />Steady Aim aktiv: Advantage auf diesen Attack.</p>}
    <label className={'tog' + (sneakBlock ? ' off' : '')}><input type="checkbox" disabled={!!sneakBlock} checked={sneak && !sneakBlock} onChange={e => setSneak(e.target.checked)} />
      <span>Sneak Attack +{D.sneak.v}d6</span><em>{sneakBlock || 'Voraussetzung: Advantage ODER Verbündeter in 5 ft des Ziels (nicht Incapacitated) und keine Disadvantage.'}</em></label>
    {ws.light && <label className="tog"><input type="checkbox" checked={off} onChange={e => setOff(e.target.checked)} /><span>Light-Zusatzangriff (Bonus Action, kein positiver Mod)</span></label>}
    <Field label="Extra Damage (optional)"><input id="atk-extra" value={extra} onChange={e => setExtra(e.target.value)} placeholder="z. B. 1d6" /></Field>
    <div className="row gap"><Btn k="gold" icon="dice" onClick={doAtk}>Attack Roll</Btn>
      <label className="tog inl"><input type="checkbox" checked={crit} onChange={e => setCrit(e.target.checked)} /><span>Critical</span></label>
      <Btn k="red" icon="dice" onClick={doDmg}>Damage Roll</Btn></div>
    {atkR && <div className="res-box"><RollLine r={atkR} /></div>}
  </Sheet>;
}

/* ---------------- Breath Weapon ---------------- */
export function BreathSheet({ onClose }) {
  const { S, D, upd, roll, toast } = useApp();
  const [shape, setShape] = useState('cone');
  const b = D.breath, left = b.max - b.used;
  const go = () => {
    if (left <= 0) { toast('Keine Breath-Weapon-Uses mehr bis zum Long Rest.'); return; }
    upd(s => { s.used['d-breath'] = (s.used['d-breath'] || 0) + 1; if (s.c.settings.tracking) s.turn.action = true; });
    roll([{ label: b.type, formula: b.dice }], { label: 'Breath Weapon · ' + (shape === 'cone' ? '15-ft Cone' : '30-ft Line'), kind: 'damage', half: true, note: `DEX-Save DC ${D.breathDC.v ?? '? (CON fehlt)'} · Misserfolg: voller Damage, Erfolg: halber Damage` });
    onClose();
  };
  return <Sheet title={'Breath Weapon (' + b.type + ')'} onClose={onClose} foot={<><div className="sp" /><Btn k="ghost" onClick={onClose}>Abbrechen</Btn><Btn k="red" icon="flame" onClick={go}>Use & Roll</Btn></>}>
    <Seg value={shape} onChange={setShape} opts={[['cone', '15-ft Cone'], ['line', '30-ft Line (5 ft breit)']]} />
    <dl className="dl tight">
      <dt>Damage</dt><dd>{b.dice} {b.type} (skaliert: L5 2d10, L11 3d10, L17 4d10)</dd>
      <dt>Save</dt><dd>Dexterity · DC {D.breathDC.v ?? <Unconf>CON-Mod nicht eingetragen</Unconf>} <small className="muted">(8 + CON + PB)</small></dd>
      <dt>Uses</dt><dd>{left}/{b.max} · Long Rest · = Proficiency Bonus</dd>
      <dt>Economy</dt><dd>Ersetzt einen Attack der Attack Action · kein Spell, kein Slot</dd>
    </dl>
  </Sheet>;
}

/* ---------------- Cast ---------------- */
export const cantripMult = L => 1 + (L >= 5) + (L >= 11) + (L >= 17);
export function CastSheet({ onClose, spellId, econ: econOv }) {
  const { S, D, upd, roll, toast } = useApp();
  const sp = S.spells.find(s => s.id === spellId);
  const item = sp?.itemId ? S.items.find(i => i.id === sp.itemId) : null;
  const avail = D.slots.filter(s => s.l >= (sp?.level || 0) && s.max - s.used > 0);
  const [slot, setSlot] = useState(() => avail[0]?.l ?? sp?.level ?? 0);
  const [pay, setPay] = useState(() => !sp ? 'none' : sp.level === 0 ? 'none' : item ? 'item' : sp.src === 'class' ? 'slot' : sp.ownUses ? 'own' : 'slot');
  const [cast, setCast] = useState(false);
  const [atkR, setAtkR] = useState(null);
  const [crit, setCrit] = useState(false);
  const [healR, setHealR] = useState(null);
  if (!sp) return <Sheet title="Spell" onClose={onClose}><p>Spell nicht gefunden.</p></Sheet>;
  const lvl = item ? (+item.spellCfg?.castLevel || sp.level) : pay === 'slot' ? slot : sp.level;
  const mode = sp.mode || 'none';
  const econ = econOv || ((sp.time || '').toLowerCase().includes('bonus') ? 'bonus' : (sp.time || '').toLowerCase().includes('reaction') ? 'reaction' : (sp.time || '').toLowerCase() === 'action' ? 'action' : null);
  // Würfel
  let dice = sp.dice || '';
  if (sp.level === 0 && /^\d+d\d+/.test(dice)) dice = dice.replace(/^(\d+)d/, (a, n) => (n * cantripMult(D.L)) + 'd');
  const up = (sp.upcast || '').match(/\+(\d+)d(\d+)/);
  if (up && lvl > sp.level && dice) dice += '+' + (up[1] * (lvl - sp.level)) + 'd' + up[2];
  let healMod = 0, healNote = '';
  if (mode === 'heal') {
    if (item) {
      const cfg = item.spellCfg || {};
      if (cfg.ability) { healMod = D.mods[cfg.ability].v ?? 0; healNote = ABN[cfg.ability] + '-Mod' + (cfg.confirmed ? '' : ' (unbestätigt)'); }
      else if (cfg.fixed != null) { healMod = +cfg.fixed; healNote = 'fester Modifier' + (cfg.confirmed ? '' : ' (unbestätigt)'); }
      else healNote = 'Modifier unbestätigt – +0 gerechnet';
    } else if (/^\d+d\d+$/.test(sp.dice || '')) { healMod = D.mods.int.v ?? 0; healNote = 'INT-Mod (Spellcasting Ability)'; }
  }
  const doCast = () => {
    if (pay === 'slot' && sp.level > 0) {
      const s = D.slots.find(x => x.l === slot);
      if (!s || s.max - s.used <= 0) { toast('Kein freier Spell Slot auf Level ' + slot + '.'); return; }
    }
    if (pay === 'item' && item.charges.max != null && item.charges.max - item.charges.used < (item.spellCfg?.perCast || 1)) { toast('Keine Charges mehr im Item.'); return; }
    upd(s => {
      if (pay === 'slot' && sp.level > 0) s.slotsUsed[slot] = (s.slotsUsed[slot] || 0) + 1;
      if (pay === 'item') { const i = s.items.find(x => x.id === item.id); i.charges.used = (i.charges.used || 0) + (+i.spellCfg?.perCast || 1); }
      if (pay === 'own') s.used['sp-' + sp.id] = (s.used['sp-' + sp.id] || 0) + 1;
      if (sp.conc) s.conc = sp.id;
      if (econ && s.c.settings.tracking) s.turn[econ] = true;
    });
    if (sp.conc && S.conc && S.conc !== sp.id) toast('Vorherige Concentration beendet.');
    setCast(true);
  };
  const ownMax = sp.ownUses ? maxUses(sp.ownUses, D.L, D.P) : null;
  return <Sheet title={'Cast · ' + sp.name} onClose={onClose}>
    <p className="sm muted">{sp.level ? 'Level ' + sp.level : 'Cantrip'} · {sp.school} · {sp.time} · {sp.range} · {sp.comp} · {sp.duration}</p>
    <p className="ent-d">{sp.desc}</p>
    {!cast ? <>
      {sp.level > 0 && <>
        <Seg value={pay} onChange={setPay} opts={[...(item ? [['item', 'Item-Charge']] : []), ...(sp.src !== 'item' ? [['slot', 'Spell Slot']] : []), ...(sp.ownUses ? [['own', 'Eigene Uses']] : []), ['none', 'Ohne Kosten']]} />
        {pay === 'slot' && (avail.length ? <div className="row gap wrap"><span className="lbl">Slot-Level</span>{avail.map(s => <button type="button" key={s.l} className={'chip tog' + (slot === s.l ? ' on vio' : '')} onClick={() => setSlot(s.l)}>L{s.l} ({s.max - s.used})</button>)}</div> : <p className="hint warn"><Icon n="warn" s={14} />Keine passenden Spell Slots frei.</p>)}
        {pay === 'item' && <p className="hint"><Icon n="ring" s={14} />Verbraucht {item.spellCfg?.perCast || 1} Charge von „{item.name}“ – <b>kein</b> Arcane-Trickster-Slot. {item.charges.max == null ? 'Max. Charges unbestätigt.' : `${item.charges.max - item.charges.used}/${item.charges.max} übrig.`} Casting Level {lvl}{item.spellCfg?.confirmed ? '' : ' (unbestätigt)'}.</p>}
        {pay === 'own' && <p className="hint">Eigene Uses: {ownMax - (S.used['sp-' + sp.id] || 0)}/{ownMax}</p>}
        {pay === 'none' && <p className="hint">Ohne Ressourcenverbrauch (z. B. Ritual oder DM-Entscheidung).</p>}
      </>}
      {sp.conc && <p className="hint"><Icon n="spells" s={14} />Concentration{S.conc && S.conc !== sp.id ? ' – beendet die aktuelle Concentration.' : ''}</p>}
      <div className="row"><div className="sp" /><Btn k="vio" icon="spells" onClick={doCast}>Cast</Btn></div>
    </> : <>
      <p className="hint ok"><Icon n="check" s={14} />Cast{sp.level ? ' mit Level-' + lvl + '-Slot' : ''}.</p>
      <div className="row gap wrap">
        {mode === 'attack' && <Btn k="gold" icon="dice" onClick={() => { const r = roll([{ label: 'd20', formula: fmtF('1d20', D.spellAtk.v ?? 0) }], { label: sp.name + ' · Spell Attack', kind: 'attack', d20: true }); if (r) { setAtkR(r); setCrit(r.nat === 20); } }}>Spell Attack {sgn(D.spellAtk.v)}</Btn>}
        {mode.startsWith('save') && <Chip k="vio">{mode.split(':')[1].toUpperCase()}-Save DC {D.spellDC.v ?? '?'}</Chip>}
        {dice && mode !== 'heal' && <Btn k="red" icon="dice" onClick={() => roll([{ label: sp.dtype || '', formula: dice }], { label: sp.name + ' · Damage', kind: 'damage', crit, half: mode.startsWith('save') && /halb|half/i.test(sp.desc) })}>Damage {dice}</Btn>}
        {mode === 'attack' && dice && <label className="tog inl"><input type="checkbox" checked={crit} onChange={e => setCrit(e.target.checked)} /><span>Critical</span></label>}
        {mode === 'heal' && dice && <Btn k="em" icon="dice" onClick={() => { const r = roll([{ label: 'Healing', formula: fmtF(dice, healMod) }], { label: sp.name + ' · Healing', kind: 'heal', note: healNote }); setHealR(r); }}>Healing {fmtF(dice, healMod)}</Btn>}
      </div>
      {atkR && <div className="res-box"><RollLine r={atkR} /></div>}
      {healR && <div className="res-box"><RollLine r={healR} /><Btn k="sm em" onClick={() => { upd(s => { const h = s.c.hp; if (h.cur == null) return; h.cur = Math.min(D.hpMax.v ?? Infinity, h.cur + healR.total); if (h.cur > 0) s.c.death = { s: 0, f: 0 }; }); toast(S.c.hp.cur == null ? 'HP nicht eingetragen.' : '+' + healR.total + ' HP'); onClose(); }}>Auf mich anwenden</Btn></div>}
    </>}
  </Sheet>;
}

/* ---------------- Spells hinzufügen / bearbeiten ---------------- */
export function AddSpellSheet({ onClose, swapId, itemId, level }) {
  const { S, D, upd, open, toast } = useApp();
  const [src, setSrc] = useState(itemId ? 'item' : 'class');
  const [it, setIt] = useState(itemId || S.items[0]?.id || '');
  const [q, setQ] = useState('');
  const [lv, setLv] = useState(level != null ? String(level) : 'all');
  const lib = SPELL_LIB.filter(s => (lv === 'all' || String(s.level) === lv) && (!q || s.name.toLowerCase().includes(q.toLowerCase())));
  const have = new Set(S.spells.map(s => s.name + '|' + s.src));
  const pick = l => {
    const warn = [];
    if (src === 'class' && !l.wizard) warn.push('Nicht auf der Wizard-Liste');
    if (src === 'class' && l.level > D.maxSpellLvl) warn.push('Über deinem höchsten Slot-Level');
    const sp = { ...clone(l), id: uid('sp'), src, prepared: true, official: 'summary' };
    delete sp.wizard;
    if (src === 'item') sp.itemId = it;
    upd(s => {
      if (swapId) { const i = s.spells.findIndex(x => x.id === swapId); if (i >= 0) s.spells.splice(i, 1, sp); else s.spells.push(sp); if (s.conc === swapId) s.conc = null; }
      else s.spells.push(sp);
      if (src === 'item') { const i = s.items.find(x => x.id === it); if (i) { i.grants = i.grants || {}; i.grants.spells = [...(i.grants.spells || []), sp.id]; } }
    });
    toast((swapId ? 'Ausgetauscht: ' : 'Hinzugefügt: ') + l.name + (warn.length ? ' · Warnung: ' + warn.join(', ') : ''));
    onClose();
  };
  return <Sheet title={swapId ? 'Spell austauschen' : 'Spell hinzufügen'} onClose={onClose} wide>
    {!swapId && <Seg k="sm" value={src} onChange={setSrc} opts={Object.entries(SPELL_SRC)} />}
    {src === 'item' && <Field label="Magic Item"><select id="as-item" value={it} onChange={e => setIt(e.target.value)}>{S.items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}</select></Field>}
    {src === 'class' && <p className="hint"><Icon n="info" s={14} />Arcane Trickster 2024: Wizard-Spells aller Schools. Bei Level-up darfst du einen vorbereiteten Spell austauschen. Andere Spells sind mit Warnung erlaubt.</p>}
    <div className="row gap"><input className="search" type="search" placeholder="Spell suchen" value={q} onChange={e => setQ(e.target.value)} aria-label="Spell suchen" />
      <select aria-label="Level" value={lv} onChange={e => setLv(e.target.value)} className="w80"><option value="all">Alle</option><option value="0">Cantrip</option><option value="1">Level 1</option></select></div>
    <ul className="pick">
      {lib.map(l => { const dupe = have.has(l.name + '|' + src); return <li key={l.name}>
        <button type="button" onClick={() => pick(l)} disabled={dupe}>
          <span><b>{l.name}</b><small>{l.level ? 'Level ' + l.level : 'Cantrip'} · {l.school} · {l.time} · {l.range}{l.conc ? ' · Conc.' : ''}{!l.wizard && src === 'class' ? ' · nicht Wizard' : ''}</small><em>{l.desc}</em></span>
          {dupe ? <Chip>vorhanden</Chip> : <Icon n="plus" s={18} />}
        </button></li>; })}
    </ul>
    <div className="row"><div className="sp" /><Btn k="sm" icon="edit" onClick={() => { onClose(); open('spellEdit', { isNew: true, preset: { src: src === 'class' ? 'homebrew' : src, itemId: src === 'item' ? it : '', swapId } }); }}>Eigenen Spell anlegen</Btn></div>
  </Sheet>;
}

export const SPELL_FIELDS = (items) => [
  { k: 'name', label: 'Name' }, { k: 'level', label: 'Spell Level (0 = Cantrip)', type: 'num', half: true }, { k: 'school', label: 'School', type: 'sel', opts: Object.fromEntries(SCHOOLS.map(s => [s, s])), half: true },
  { k: 'time', label: 'Casting Time', half: true, ph: 'Action' }, { k: 'range', label: 'Range', half: true }, { k: 'comp', label: 'Components', half: true, ph: 'V, S, M' }, { k: 'duration', label: 'Duration', half: true },
  { k: 'conc', label: 'Concentration', type: 'bool' }, { k: 'ritual', label: 'Ritual', type: 'bool' },
  { k: 'mode', label: 'Attack oder Saving Throw', type: 'sel', opts: { none: 'Keiner', attack: 'Spell Attack', 'save:str': 'STR Save', 'save:dex': 'DEX Save', 'save:con': 'CON Save', 'save:int': 'INT Save', 'save:wis': 'WIS Save', 'save:cha': 'CHA Save', heal: 'Healing', auto: 'Trifft automatisch' } },
  { k: 'dice', label: 'Damage / Healing Dice', half: true, ph: '2d4' }, { k: 'dtype', label: 'Damage Type', half: true },
  { k: 'upcast', label: 'Upcasting', ph: '+1d6 pro Slot-Level über 1' }, { k: 'desc', label: 'Beschreibung', type: 'area' },
  { k: 'src', label: 'Herkunft', type: 'sel', opts: SPELL_SRC }, { k: 'itemId', label: 'Magic Item', type: 'sel', opts: Object.fromEntries([['', '—'], ...items.map(i => [i.id, i.name])]), show: v => v.src === 'item' },
  { k: 'usesMax', label: 'Eigene Uses (leer = Spell Slot)', type: 'num', half: true, show: v => v.src !== 'item' && v.src !== 'class' }, { k: 'usesRe', label: 'Recharge', type: 'sel', opts: RECHARGE, half: true, show: v => v.src !== 'item' && v.src !== 'class' },
];
export function SpellEditSheet({ onClose, spellId, isNew, preset }) {
  const { S, upd, toast } = useApp();
  const sp = isNew ? { name: '', level: 1, school: 'Evocation', time: 'Action', range: '', comp: 'V, S', duration: 'Instantaneous', conc: false, ritual: false, mode: 'none', dice: '', dtype: '', upcast: '', desc: '', src: 'homebrew', itemId: '', ...preset } : S.spells.find(s => s.id === spellId);
  if (!sp) return null;
  const v0 = { ...sp, usesMax: sp.ownUses?.maxUses ?? null, usesRe: sp.ownUses?.recharge || 'long' };
  return <FormSheet title={isNew ? 'Eigener Spell' : 'Spell bearbeiten'} fields={SPELL_FIELDS(S.items)} value={v0} onClose={onClose} onOk={v => {
    if (!v.name) { toast('Name fehlt.'); return; }
    const { usesMax, usesRe, swapId, ...rest } = v;
    const n = { ...rest, level: Math.max(0, Math.min(9, +v.level || 0)), ownUses: usesMax ? { maxMode: 'fixed', maxUses: usesMax, recharge: usesRe } : null };
    if (n.src !== 'item') n.itemId = '';
    upd(s => {
      if (isNew) {
        n.id = uid('sp'); n.prepared = true; n.official = n.src === 'homebrew' ? 'homebrew' : 'custom';
        if (preset?.swapId) { const i = s.spells.findIndex(x => x.id === preset.swapId); i >= 0 ? s.spells.splice(i, 1, n) : s.spells.push(n); } else s.spells.push(n);
      } else { const i = s.spells.findIndex(x => x.id === spellId); s.spells[i] = { ...s.spells[i], ...n }; }
      const id = isNew ? n.id : spellId;
      s.items.forEach(i => { if (i.grants?.spells) i.grants.spells = i.grants.spells.filter(x => x !== id); });
      if (n.src === 'item' && n.itemId) { const i = s.items.find(x => x.id === n.itemId); if (i) { i.grants = i.grants || {}; i.grants.spells = [...(i.grants.spells || []), id]; } }
    });
  }} />;
}

