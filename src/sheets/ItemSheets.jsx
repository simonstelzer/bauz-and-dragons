import React, { useState, useMemo, useEffect } from 'react';
import { useApp, Sheet, FormSheet, Btn, IconBtn, Icon, Chip, Field, Seg, Pips, Unconf } from '../components/ui.jsx';
import { RollLine } from '../components/RollLine.jsx';
import { ABIL, ABN, SKILLS, DMG_TYPES, RECHARGE, ECON, SCHOOLS, SPELL_SRC, SPELL_LIB, WEAPONS, ARMORS, MASTERIES, pbFor } from '../rules/rules2024.js';
import { sgn, uid, clone, derive, ITEM_TYPES, FEAT_CATS, TAGS, maxUses } from '../domain/index.js';

/* ---------------- Items ---------------- */
export const blankItem = () => ({ id: uid('it'), name: '', type: 'gear', qty: 1, weight: null, equipped: false, desc: '', attune: { req: 'no', on: false }, charges: { max: null, used: 0, recharge: 'long' }, grants: { spells: [], acBonus: 0, resist: [], saveBonus: 0 }, homebrew: false });
export function ItemEditSheet({ onClose, id, preset }) {
  const { S, upd, toast } = useApp();
  const it = id ? S.items.find(x => x.id === id) : { ...blankItem(), ...preset };
  if (!it) return null;
  const w = it.weapon || {}, a = it.armor || {}, sc = it.spellCfg || {};
  const v0 = {
    name: it.name, type: it.type, qty: it.qty, weight: it.weight, equipped: it.equipped, desc: it.desc, homebrew: it.homebrew, magicBonus: it.magicBonus ?? null,
    attReq: it.attune?.req || 'no', attOn: !!it.attune?.on, chMax: it.charges?.max ?? null, chRe: it.charges?.recharge || 'long',
    acBonus: it.grants?.acBonus || null, saveBonus: it.grants?.saveBonus || null, resist: (it.grants?.resist || []).join(', '),
    wKind: w.kind || '', wDmg: w.dmg || '1d6', wType: w.dtype || 'Piercing', wProps: (w.props || []).join(', '), wMastery: w.mastery || '', wRanged: !!w.ranged, wRange: w.range || '', wProf: w.proficient !== false, wAb: w.ability || 'auto', wAtk: w.atkBonus ?? null, wDmgB: w.dmgBonus ?? null,
    aKind: a.kind || 'light', aBase: a.base ?? 11,
    scLvl: sc.castLevel ?? 1, scAb: sc.ability || '', scFixed: sc.fixed ?? null, scConf: !!sc.confirmed, scPer: sc.perCast ?? 1,
  };
  const F = [
    { k: 'name', label: 'Name' }, { k: 'type', label: 'Category', type: 'sel', opts: ITEM_TYPES, half: true }, { k: 'qty', label: 'Quantity', type: 'num', half: true },
    { k: 'weight', label: 'Weight (lb)', type: 'num', half: true }, { k: 'magicBonus', label: 'Magic Bonus (+1 usw.)', type: 'num', half: true },
    { k: 'equipped', label: 'Equipped', type: 'bool' }, { k: 'homebrew', label: 'Homebrew Item', type: 'bool' },
    { k: 'desc', label: 'Beschreibung', type: 'area', rows: 3 },
    { k: 'wKind', label: 'Weapon Type (für Mastery)', show: v => v.type === 'weapon', half: true, ph: 'Dagger' }, { k: 'wDmg', label: 'Damage', show: v => v.type === 'weapon', half: true },
    { k: 'wType', label: 'Damage Type', type: 'sel', opts: Object.fromEntries(DMG_TYPES.map(d => [d, d])), show: v => v.type === 'weapon', half: true }, { k: 'wMastery', label: 'Mastery', type: 'sel', opts: { '': '—', ...Object.fromEntries(Object.keys(MASTERIES).map(m => [m, m])) }, show: v => v.type === 'weapon', half: true },
    { k: 'wProps', label: 'Properties (Komma)', show: v => v.type === 'weapon', ph: 'Finesse, Light' }, { k: 'wRanged', label: 'Ranged Weapon', type: 'bool', show: v => v.type === 'weapon' },
    { k: 'wRange', label: 'Range', show: v => v.type === 'weapon', half: true }, { k: 'wAb', label: 'Ability', type: 'sel', opts: { auto: 'Automatisch', str: 'STR', dex: 'DEX', int: 'INT' }, show: v => v.type === 'weapon', half: true },
    { k: 'wProf', label: 'Proficient', type: 'bool', show: v => v.type === 'weapon' }, { k: 'wAtk', label: 'Extra Attack Bonus', type: 'num', show: v => v.type === 'weapon', half: true }, { k: 'wDmgB', label: 'Extra Damage Bonus', type: 'num', show: v => v.type === 'weapon', half: true },
    { k: 'aKind', label: 'Armor Type', type: 'sel', opts: { light: 'Light', medium: 'Medium', heavy: 'Heavy', shield: 'Shield' }, show: v => v.type === 'armor', half: true }, { k: 'aBase', label: 'Base AC / Shield-Bonus', type: 'num', show: v => v.type === 'armor', half: true },
    { k: 'attReq', label: 'Attunement', type: 'sel', opts: { no: 'Nicht nötig', yes: 'Erforderlich', unknown: 'Unbestätigt' }, half: true }, { k: 'attOn', label: 'Attuned', type: 'bool', show: v => v.attReq === 'yes' },
    { k: 'chMax', label: 'Max. Charges (leer = keine/unbestätigt)', type: 'num', half: true }, { k: 'chRe', label: 'Charge-Recharge', type: 'sel', opts: RECHARGE, half: true },
    { k: 'acBonus', label: 'Passiver AC-Bonus', type: 'num', half: true }, { k: 'saveBonus', label: 'Bonus auf alle Saving Throws', type: 'num', half: true },
    { k: 'resist', label: 'Gewährte Resistances (Komma)', ph: 'Fire, Cold' },
    { k: 'scLvl', label: 'Item-Spell: Casting Level', type: 'num', half: true, show: () => !!it.spellCfg || (it.grants?.spells || []).length > 0 }, { k: 'scPer', label: 'Charges pro Cast', type: 'num', half: true, show: () => !!it.spellCfg || (it.grants?.spells || []).length > 0 },
    { k: 'scAb', label: 'Item-Spell: Modifier', type: 'sel', opts: { '': 'Unbestätigt (+0)', int: 'INT', wis: 'WIS', cha: 'CHA', fixed: 'Fester Wert' }, half: true, show: () => !!it.spellCfg || (it.grants?.spells || []).length > 0 },
    { k: 'scFixed', label: 'Fester Modifier', type: 'num', half: true, show: v => v.scAb === 'fixed' }, { k: 'scConf', label: 'Item-Spell-Werte vom DM bestätigt', type: 'bool', show: () => !!it.spellCfg || (it.grants?.spells || []).length > 0 },
  ];
  return <FormSheet title={id ? 'Item bearbeiten' : 'Neues Item'} fields={F} value={v0} onClose={onClose} onOk={v => {
    if (!v.name) { toast('Name fehlt.'); return; }
    upd(s => {
      let x = s.items.find(i => i.id === it.id);
      if (!x) { x = clone(it); s.items.push(x); }
      Object.assign(x, { name: v.name, type: v.type, qty: v.qty ?? 1, weight: v.weight, equipped: !!v.equipped, desc: v.desc, homebrew: !!v.homebrew, magicBonus: v.magicBonus });
      x.attune = { req: v.attReq, on: v.attReq === 'yes' && !!v.attOn };
      x.charges = { ...(x.charges || {}), max: v.chMax, recharge: v.chRe, used: Math.min(x.charges?.used || 0, v.chMax ?? 999) };
      x.grants = { ...(x.grants || { spells: [] }), acBonus: v.acBonus || 0, saveBonus: v.saveBonus || 0, resist: v.resist.split(',').map(t => t.trim()).filter(Boolean) };
      if (v.type === 'weapon') x.weapon = { kind: v.wKind || v.name, dmg: v.wDmg, dtype: v.wType, props: v.wProps.split(',').map(t => t.trim()).filter(Boolean), mastery: v.wMastery, ranged: !!v.wRanged, range: v.wRange, proficient: !!v.wProf, ability: v.wAb, atkBonus: v.wAtk, dmgBonus: v.wDmgB };
      if (v.type === 'armor') x.armor = { kind: v.aKind, base: v.aBase };
      if (x.spellCfg || (x.grants.spells || []).length) x.spellCfg = { castLevel: v.scLvl || 1, perCast: v.scPer || 1, ability: v.scAb === 'fixed' || !v.scAb ? null : v.scAb, fixed: v.scAb === 'fixed' ? v.scFixed : null, confirmed: !!v.scConf };
      if (v.scConf && x.id === 'ring-hw') x.unconfirmed = false;
    });
  }} />;
}
export function ItemTemplatesSheet({ onClose }) {
  const { upd, toast } = useApp();
  const addW = w => { upd(s => { s.items.push({ ...blankItem(), name: w[0], type: 'weapon', weight: w[6], weapon: { kind: w[0], dmg: w[1], dtype: w[2], props: w[3], mastery: w[4], ranged: !!w[7], range: (w[3].find(p => /\(/.test(p)) || '').replace(/.*\((.*)\).*/, '$1 ft'), proficient: true, ability: 'auto' } }); }); toast(w[0] + ' hinzugefügt'); };
  const addA = a => { upd(s => { s.items.push({ ...blankItem(), name: a[0], type: 'armor', weight: a[3], armor: { kind: a[2], base: a[1] }, desc: a[4] ? 'Disadvantage auf Stealth' : '' }); }); toast(a[0] + ' hinzugefügt'); };
  return <Sheet title="SRD 5.2.1 – Weapons & Rüstungen" onClose={onClose} wide>
    <p className="hint"><Icon n="info" s={14} />Fügt nur die Vorlage hinzu. Ausrüsten und Weapon Mastery wählst du selbst.</p>
    <ul className="pick">{WEAPONS.map(w => <li key={w[0]}><button type="button" onClick={() => addW(w)}><span><b>{w[0]}</b><small>{w[1]} {w[2]} · {w[3].join(', ') || '—'} · Mastery {w[4]} · {w[5]}</small></span><Icon n="plus" s={18} /></button></li>)}
      {ARMORS.map(a => <li key={a[0]}><button type="button" onClick={() => addA(a)}><span><b>{a[0]}</b><small>{a[2] === 'shield' ? '+2 AC' : a[2] === 'heavy' ? 'AC ' + a[1] : a[2] === 'medium' ? 'AC ' + a[1] + ' + Dex (max 2)' : 'AC ' + a[1] + ' + Dex'} · {a[2]}</small></span><Icon n="plus" s={18} /></button></li>)}</ul>
  </Sheet>;
}

