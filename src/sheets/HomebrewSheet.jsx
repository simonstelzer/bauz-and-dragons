import React, { useState, useMemo, useEffect } from 'react';
import { useApp, Sheet, FormSheet, Btn, IconBtn, Icon, Chip, Field, Seg, Pips, Unconf } from '../components/ui.jsx';
import { RollLine } from '../components/RollLine.jsx';
import { ABIL, ABN, SKILLS, DMG_TYPES, RECHARGE, ECON, SCHOOLS, SPELL_SRC, SPELL_LIB, WEAPONS, ARMORS, MASTERIES, pbFor } from '../rules/rules2024.js';
import { sgn, uid, clone, derive, ITEM_TYPES, FEAT_CATS, TAGS, maxUses } from '../domain/index.js';
import { blankItem } from './ItemSheets.jsx';

/* ---------------- Homebrew ---------------- */
export const HB_CATS = { ...FEAT_CATS, spell: 'Spell', cantrip: 'Cantrip', weapon: 'Weapon', magic: 'Magic Item' };
export function HomebrewSheet({ onClose, id, preset }) {
  const { S, upd, open, toast } = useApp();
  const ex = id ? S.feats.find(f => f.id === id) : null;
  const v0 = ex ? { ...ex } : { name: '', desc: '', origin: '', cat: 'feat', tag: 'homebrew', econ: 'none', dice: '', dtype: '', heal: false, save: '', dcMode: 'spell', dc: null, atkMode: 'none', atk: null, range: '', maxMode: 'none', maxUses: null, recharge: 'long', prereq: '', minLevel: null, acBonus: null, active: true, level: 1, ...preset };
  const F = [
    { k: 'cat', label: 'Kategorie', type: 'sel', opts: id ? FEAT_CATS : HB_CATS, half: true }, { k: 'tag', label: 'Kennzeichnung', type: 'sel', opts: TAGS, half: true },
    { k: 'name', label: 'Name' }, { k: 'origin', label: 'Herkunft', ph: 'z. B. Feat, DM-Belohnung, Item' }, { k: 'desc', label: 'Beschreibung', type: 'area', rows: 3 },
    { k: 'level', label: 'Spell Level', type: 'num', show: v => v.cat === 'spell', half: true },
    { k: 'econ', label: 'Action Type', type: 'sel', opts: ECON, half: true }, { k: 'range', label: 'Range', half: true },
    { k: 'dice', label: 'Dice Formula', ph: '2d6+{PB} · {L}=Level · {PB} · {HL}=½ Level', half: true }, { k: 'dtype', label: 'Damage Type', half: true },
    { k: 'heal', label: 'Würfel sind Heilung', type: 'bool', show: v => !['spell', 'cantrip', 'weapon', 'magic'].includes(v.cat) },
    { k: 'save', label: 'Saving Throw', type: 'sel', opts: { '': '—', str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA' }, half: true },
    { k: 'dcMode', label: 'Save DC', type: 'sel', opts: { spell: 'Spell Save DC', breath: '8 + CON + PB', fixed: 'Fester Wert' }, half: true, show: v => !!v.save },
    { k: 'dc', label: 'DC (fest)', type: 'num', show: v => v.save && v.dcMode === 'fixed', half: true },
    { k: 'atkMode', label: 'Attack Roll', type: 'sel', opts: { none: '—', spell: 'Spell Attack', dex: 'DEX + PB', fixed: 'Fester Bonus' }, half: true, show: v => !['weapon', 'magic'].includes(v.cat) },
    { k: 'atk', label: 'Attack Bonus (fest)', type: 'num', half: true, show: v => v.atkMode === 'fixed' },
    { k: 'maxMode', label: 'Maximum Uses', type: 'sel', opts: { none: 'Unbegrenzt / keine', fixed: 'Fester Wert', pb: '= Proficiency Bonus', level: '= Level', half: '= ½ Level' }, half: true },
    { k: 'maxUses', label: 'Uses (fest)', type: 'num', half: true, show: v => v.maxMode === 'fixed' },
    { k: 'recharge', label: 'Recharge', type: 'sel', opts: RECHARGE, half: true, show: v => v.maxMode !== 'none' },
    { k: 'prereq', label: 'Voraussetzungen' }, { k: 'minLevel', label: 'Ab Level', type: 'num', half: true }, { k: 'acBonus', label: 'Passiver AC-Bonus', type: 'num', half: true, show: v => !['spell', 'cantrip', 'weapon', 'magic'].includes(v.cat) },
    { k: 'active', label: 'Aktiv', type: 'bool' },
  ];
  const danger = ex ? <Btn k="ghost red sm" icon="trash" onClick={() => { open('confirm', { title: ex.name + ' löschen?', text: 'Der Eintrag wird entfernt.', ok: 'Löschen', fn: () => { upd(s => { s.feats = s.feats.filter(f => f.id !== id); delete s.used[id]; }); onClose(); } }); }}>Löschen</Btn> : null;
  return <FormSheet title={ex ? 'Eintrag bearbeiten' : 'Homebrew-Editor'} fields={F} value={v0} danger={danger} onClose={onClose} onOk={v => {
    if (!v.name) { toast('Name fehlt.'); return; }
    const C = S.c;
    let warn = '';
    if (v.cat === 'class' && v.origin && !new RegExp(C.cls, 'i').test(v.origin)) warn = 'Gehört nicht zur Klasse ' + C.cls + ' – erlaubt.';
    if (v.cat === 'subclass' && v.origin && !new RegExp(C.subclass, 'i').test(v.origin)) warn = 'Gehört nicht zur Subclass ' + C.subclass + ' – erlaubt.';
    if (v.cat === 'species' && v.origin && !new RegExp(C.species, 'i').test(v.origin)) warn = 'Gehört nicht zur Species ' + C.species + ' – erlaubt.';
    if (v.cat === 'spell' || v.cat === 'cantrip') {
      const econ = { action: 'Action', bonus: 'Bonus Action', reaction: 'Reaction' }[v.econ] || 'Action';
      upd(s => { s.spells.push({ id: uid('sp'), name: v.name, level: v.cat === 'cantrip' ? 0 : Math.max(1, +v.level || 1), school: 'Evocation', time: econ, range: v.range, comp: '', duration: 'Instantaneous', conc: false, ritual: false, mode: v.atkMode === 'spell' ? 'attack' : v.save ? 'save:' + v.save : v.heal ? 'heal' : 'none', dice: v.dice, dtype: v.dtype, upcast: '', desc: v.desc + (v.origin ? ' (' + v.origin + ')' : ''), src: 'homebrew', prepared: true, official: 'homebrew', ownUses: v.maxMode !== 'none' ? { maxMode: v.maxMode, maxUses: v.maxUses, recharge: v.recharge } : null }); });
      toast('Homebrew-Spell angelegt (Spells → Homebrew). Details dort bearbeitbar.'); return;
    }
    if (v.cat === 'weapon' || v.cat === 'magic') {
      const it = { ...blankItem(), name: v.name, type: v.cat === 'weapon' ? 'weapon' : 'magic', desc: v.desc, homebrew: true, equipped: true, charges: { max: v.maxMode === 'fixed' ? v.maxUses : null, used: 0, recharge: v.recharge } };
      if (v.cat === 'weapon') it.weapon = { kind: v.name, dmg: v.dice || '1d6', dtype: v.dtype || 'Slashing', props: [], mastery: '', ranged: false, range: v.range, proficient: true, ability: 'auto' };
      upd(s => { s.items.push(it); });
      toast('Homebrew Item angelegt (Inventory). Details dort bearbeitbar.'); return;
    }
    upd(s => {
      const n = { ...v, warn, id: id || uid('hb') };
      const i = s.feats.findIndex(f => f.id === n.id);
      i >= 0 ? (s.feats[i] = n) : s.feats.push(n);
    });
    if (warn) toast(warn);
  }} />;
}

