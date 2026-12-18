import React, { useState, useMemo, useEffect } from 'react';
import { useApp, Sheet, FormSheet, Btn, IconBtn, Icon, Chip, Field, Seg, Pips, Unconf } from '../components/ui.jsx';
import { RollLine } from '../components/RollLine.jsx';
import { ABIL, ABN, SKILLS, DMG_TYPES, RECHARGE, ECON, SCHOOLS, SPELL_SRC, SPELL_LIB, WEAPONS, ARMORS, MASTERIES, pbFor } from '../rules/rules2024.js';
import { sgn, uid, clone, derive, ITEM_TYPES, FEAT_CATS, TAGS, maxUses } from '../domain/index.js';

/* ---------------- Dice ---------------- */
export function DiceSheet({ onClose }) {
  const { S, roll, upd, last } = useApp();
  const [f, setF] = useState('1d20');
  const [mod, setMod] = useState('');
  const [adv, setAdv] = useState(0);
  const [crit, setCrit] = useState(false);
  const [kind, setKind] = useState('raw');
  const add = s => setF(x => { const m = x.match(new RegExp('(^|\\+)(\\d*)d' + s + '(?!\\d)')); if (m) return x.replace(new RegExp('(^|\\+)(\\d*)d' + s + '(?!\\d)'), (a, p, n) => p + ((+n || 1) + 1) + 'd' + s); return x ? x + '+1d' + s : '1d' + s; });
  const go = () => {
    const formula = f + (mod ? (+mod >= 0 ? '+' : '') + (+mod) : '');
    const isD20 = /(^|\+)1d20(?!\d)/.test(f);
    roll([{ label: '', formula }], { label: ({ raw: 'Wurf', attack: 'Attack Roll', damage: 'Damage Roll', heal: 'Healing Roll', check: 'Skill Check', save: 'Saving Throw', init: 'Initiative' })[kind] + ' · ' + formula, kind, adv: isD20 ? adv : 0, d20: isD20, crit: crit && !isD20 });
  };
  return <Sheet title="Dice Roller" onClose={onClose} wide>
    <div className="dice">
      {[4, 6, 8, 10, 12, 20, 100].map(s => <button type="button" key={s} className={'dbtn d' + s} onClick={() => add(s)}><Icon n="dice" s={16} />d{s}</button>)}
    </div>
    <form className="form" onSubmit={e => { e.preventDefault(); go(); }}>
      <div className="row gap">
        <Field label="Formel" k="grow"><input id="dice-f" value={f} onChange={e => setF(e.target.value)} placeholder="z. B. 2d6+1d4+3" /></Field>
        <Field label="Modifier" k="w80"><input id="dice-m" type="number" value={mod} onChange={e => setMod(e.target.value)} placeholder="0" /></Field>
      </div>
      <Seg k="sm" value={kind} onChange={setKind} opts={[['raw', 'Frei'], ['attack', 'Attack'], ['damage', 'Damage'], ['heal', 'Healing'], ['check', 'Check'], ['save', 'Save'], ['init', 'Initiative']]} />
      <div className="row gap wrap">
        <Seg value={adv} onChange={setAdv} opts={[[-1, 'Disadvantage'], [0, 'Normal'], [1, 'Advantage']]} />
        <label className="tog"><input type="checkbox" checked={crit} onChange={e => setCrit(e.target.checked)} /><span>Critical Hit (Würfel verdoppeln)</span></label>
      </div>
      <div className="row gap"><Btn k="ghost sm" onClick={() => setF('')}>Leeren</Btn><div className="sp" /><Btn k="gold" icon="dice" onClick={go}>Würfeln</Btn></div>
    </form>
    <div className="hist">
      <div className="row"><b>Roll History</b><div className="sp" /><Btn k="ghost sm" onClick={() => upd(s => { s.rolls = []; })}>Leeren</Btn></div>
      {S.rolls.length === 0 && <p className="muted">Noch keine Würfe.</p>}
      {S.rolls.map((r, i) => <div key={r.t + '-' + i} className="hrow"><RollLine r={r} /><small className="muted">{new Date(r.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></div>)}
    </div>
  </Sheet>;
}

