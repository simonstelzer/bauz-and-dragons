import React, { useState } from 'react';
import { useApp, Card, Icon, Btn, IconBtn, Chip, Pips, Unconf } from '../components/ui.jsx';
import { STD_ACTIONS, ECON, RECHARGE, MASTERIES, ABN } from '../rules/rules2024.js';
import { sgn, maxUses, evalScale } from '../domain/index.js';
import { HpCard, rollCheck } from './Overview.jsx';

export function weaponStats(it, D, S) {
  const w = it.weapon || {}, props = w.props || [];
  const finesse = props.some(p => /finesse/i.test(p)), ranged = !!w.ranged, light = props.some(p => /^light/i.test(p));
  const ms = D.mods.str.v, md = D.mods.dex.v;
  let ab = ranged ? 'dex' : 'str', mod = ranged ? md : ms;
  if (finesse && !ranged) { if (ms == null || (md != null && md >= ms)) { ab = 'dex'; mod = md; } else { ab = 'str'; mod = ms; } }
  if (w.ability && w.ability !== 'auto') { ab = w.ability; mod = D.mods[ab].v; }
  const prof = w.proficient !== false;
  const atk = mod == null ? null : mod + (prof ? D.P : 0) + (+w.atkBonus || 0) + (+it.magicBonus || 0) + (w.ranged && S?.feats?.some(f => f.active !== false && /^archery$/i.test((f.name || '').trim())) ? 2 : 0);
  const dmgMod = mod == null ? null : mod + (+w.dmgBonus || 0) + (+it.magicBonus || 0);
  const kind = w.kind || it.name;
  const mastery = w.mastery && S.c.mastery.includes(kind) ? w.mastery : null;
  return { finesse, ranged, light, ab, mod, atk, dmgMod, prof, mastery, kind, sneakOk: finesse || ranged, range: w.range || (ranged ? '' : props.some(p => /reach/i.test(p)) ? '10 ft' : '5 ft') };
}

export function useEntries() {
  const ctx = useApp();
  const { S, D, upd, open, roll, toast } = ctx;
  const c = S.c, L = D.L, out = [];
  const spend = econ => {
    if (!c.settings.tracking || !['action', 'bonus', 'reaction'].includes(econ)) return;
    if (S.turn[econ]) toast(ECON[econ] + ' wurde in diesem Turn bereits genutzt.');
    upd(s => { s.turn[econ] = true; });
  };
  const useCount = (id, max) => ({ max, used: S.used[id] || 0, onToggle: d => upd(s => { s.used[id] = Math.max(0, Math.min(max ?? 999, (s.used[id] || 0) + d)); }) });

  // Weapons
  const weapons = S.items.filter(i => i.type === 'weapon').sort((a, b) => (b.equipped ? 1 : 0) - (a.equipped ? 1 : 0));
  for (const it of weapons) {
    const ws = weaponStats(it, D, S);
    out.push({
      key: 'w-' + it.id, name: it.name, origin: 'Weapon' + (it.equipped ? '' : ' · unequipped'), econ: 'action',
      desc: (it.weapon.props || []).join(', ') + (ws.mastery ? ` · Mastery ${ws.mastery}: ${MASTERIES[ws.mastery] || ''}` : it.weapon.mastery ? ` · Mastery ${it.weapon.mastery} (nicht gewählt)` : ''),
      range: ws.range, atk: ws.atk, dmg: it.weapon.dmg + (ws.dmgMod ? sgn(ws.dmgMod) : ''), dtype: it.weapon.dtype, dim: !it.equipped,
      req: ws.sneakOk ? 'Sneak Attack möglich' : '', tags: ws.mastery ? ['Mastery'] : [],
      acts: [{ l: 'Attack', icon: 'dice', k: 'gold', fn: () => open('attack', { itemId: it.id }) }],
    });
  }
  // Unarmed Strike
  const ms = D.mods.str.v;
  out.push({ key: 'unarmed', name: 'Unarmed Strike', origin: 'Rules 2024', econ: 'action', desc: 'Damage 1 + Str-Mod (Bludgeoning), alternativ Grapple oder Shove (Save DC 8 + Str + PB).', range: '5 ft', atk: ms == null ? null : ms + D.P, dmg: ms == null ? '1 + Str' : String(Math.max(0, 1 + ms)), dtype: 'Bludgeoning',
    acts: [{ l: 'Attack', icon: 'dice', fn: () => { spend('action'); rollCheck(roll, 'Unarmed Strike', ms == null ? null : ms + D.P, 'attack'); } }] });
  // Breath Weapon
  if (D.isDB) {
    const b = D.breath;
    out.push({ key: 'breath', name: 'Breath Weapon (' + b.type + ')', origin: 'Dragonborn', econ: 'action', k: 'dmg',
      desc: 'Ersetzt einen Attack der Attack Action. 15-ft Cone ODER 30-ft Line (5 ft breit). Ziele: Dex-Save, voller Damage bei Misserfolg, halber bei Erfolg. Kein Spell, kein Spell Slot.',
      range: '15-ft Cone / 30-ft Line', dc: D.breathDC, saveAb: 'DEX', dmg: b.dice, dtype: b.type, uses: { max: b.max, used: b.used, onToggle: d => upd(s => { s.used['d-breath'] = Math.max(0, Math.min(b.max, (s.used['d-breath'] || 0) + d)); }) }, recharge: 'long',
      req: D.breathDC.v == null ? 'Save DC braucht Constitution-Modifier (nicht eingetragen)' : '', tags: ['Nonmagical'],
      acts: [{ l: 'Use', icon: 'flame', k: 'red', fn: () => open('breath') }] });
  }
  // Rogue / Subclass / Species Features (aktiv)
  const F = id => D.feats.find(f => f.id === id && f.active);
  if (F('r-cunning')) for (const [n, d] of [['Dash', 'Zusätzliche Movement in Höhe deiner Speed.'], ['Disengage', 'Keine Opportunity Attacks durch deine Movement in diesem Turn.'], ['Hide', 'Dex (Stealth) DC 15 bei Deckung oder außer Sicht. Erfolg: Invisible.']]) {
    out.push({ key: 'ca-' + n, name: 'Cunning Action: ' + n, origin: 'Rogue L2', econ: 'bonus', desc: d,
      acts: [n === 'Hide' ? { l: 'Stealth', icon: 'dice', fn: () => { spend('bonus'); rollCheck(roll, 'Hide (Stealth)', D.skills.stealth.v, 'check', 0, 'DC 15'); } } : { l: 'Use', icon: 'check', fn: () => { spend('bonus'); if (n === 'Dash') toast('Dash: +' + D.speed.v + ' ft Movement'); } }] });
  }
  if (F('r-steady')) out.push({ key: 'steady', name: 'Steady Aim', origin: 'Rogue L3', econ: 'bonus', desc: F('r-steady').desc, req: 'Noch nicht bewegt in diesem Turn', tags: S.turn.steady ? ['Active'] : [],
    acts: [{ l: S.turn.steady ? 'Active' : 'Activate', icon: 'eye', k: S.turn.steady ? 'em' : '', fn: () => { if (S.turn.move && c.settings.tracking) toast('Achtung: Du hast dich in diesem Turn schon bewegt.'); spend('bonus'); upd(s => { s.turn.steady = true; s.turn.move = true; }); toast('Advantage auf den nächsten Attack · Speed 0 bis Turnende'); } }] });
  if (F('at-legerdemain')) {
    const mh = S.spells.find(s => /mage hand/i.test(s.name));
    out.push({ key: 'mhl', name: 'Mage Hand Legerdemain', origin: 'Arcane Trickster', econ: 'bonus', k: 'magic', desc: F('at-legerdemain').desc, range: '30 ft',
      acts: [mh && { l: 'Cast Mage Hand', icon: 'hand', k: 'vio', fn: () => open('cast', { spellId: mh.id, econ: 'bonus' }) }, { l: 'Control Hand', icon: 'check', fn: () => spend('bonus') },
        { l: 'Sleight of Hand', icon: 'dice', fn: () => { spend('bonus'); rollCheck(roll, 'Sleight of Hand (Mage Hand)', D.skills.sleight.v); } }].filter(Boolean) });
  }
  if (F('d-flight')) out.push({ key: 'flight', name: 'Draconic Flight', origin: 'Dragonborn L5', econ: 'bonus', desc: F('d-flight').desc, uses: useCount('d-flight', 1), recharge: 'long', acts: [{ l: 'Activate', icon: 'check', fn: () => { spend('bonus'); upd(s => { s.used['d-flight'] = 1; }); } }] });
  if (F('r-uncanny')) out.push({ key: 'uncanny', name: 'Uncanny Dodge', origin: 'Rogue L5', econ: 'reaction', desc: F('r-uncanny').desc, acts: [{ l: 'Use', icon: 'shield', fn: () => spend('reaction') }] });
  if (F('at-thief')) out.push({ key: 'thief', name: 'Spell Thief', origin: 'Arcane Trickster L17', econ: 'reaction', k: 'magic', desc: F('at-thief').desc, dc: D.spellDC, uses: useCount('at-thief', 1), recharge: 'long', acts: [] });
  if (F('r-luck')) out.push({ key: 'luck', name: 'Stroke of Luck', origin: 'Rogue L20', econ: 'free', desc: F('r-luck').desc, uses: useCount('r-luck', 1), recharge: 'short', acts: [] });
  // Light-Weapon Zusatzangriff
  const lights = weapons.filter(w => w.equipped && (w.weapon.props || []).some(p => /^light/i.test(p)));
  if (lights.length) out.push({ key: 'light-extra', name: 'Light Weapon Extra Attack', origin: 'Regel 2024 (Light)', econ: 'bonus', desc: 'Nach einem Attack mit einer Light-Weapon: Bonus Action-Attack mit einer anderen Light-Weapon, ohne positiven Ability-Mod im Damage. Mit Nick-Mastery Teil der Attack Action.', acts: lights.map(w => ({ l: w.name, icon: 'dice', fn: () => open('attack', { itemId: w.id, offhand: true }) })) });

  // Spells
  for (const sp of S.spells) {
    if (sp.src === 'class' && !sp.prepared && sp.level > 0) continue;
    const t = (sp.time || '').toLowerCase();
    const econ = t.includes('bonus') ? 'bonus' : t.includes('reaction') ? 'reaction' : t === 'action' ? 'action' : null;
    if (!econ) continue;
    const item = sp.itemId ? S.items.find(i => i.id === sp.itemId) : null;
    if (sp.itemId && !item) continue;
    const uses = item ? (item.charges.max != null ? { max: item.charges.max, used: item.charges.used, onToggle: d => upd(s => { const i = s.items.find(x => x.id === item.id); i.charges.used = Math.max(0, Math.min(i.charges.max, i.charges.used + d)); }) } : null)
      : sp.ownUses ? useCount('sp-' + sp.id, maxUses(sp.ownUses, L, D.P)) : null;
    out.push({ key: 'sp-' + sp.id, name: sp.name, origin: (item ? 'Magic Item: ' + item.name : { class: 'Arcane Trickster', species: 'Species', feat: 'Feat', homebrew: 'Homebrew' }[sp.src] || sp.src) + ' · ' + (sp.level ? 'Level ' + sp.level : 'Cantrip'),
      econ, k: sp.mode === 'heal' ? 'heal' : 'magic', desc: sp.desc, range: sp.range, atk: sp.mode === 'attack' ? D.spellAtk.v : null, dc: sp.mode?.startsWith('save') ? D.spellDC : null, saveAb: sp.mode?.startsWith('save') ? sp.mode.split(':')[1].toUpperCase() : null,
      dmg: sp.dice, dtype: sp.dtype, uses, recharge: item ? item.charges.recharge : sp.ownUses?.recharge,
      req: item && item.charges.max == null ? 'Charges unbestätigt · seit Rest genutzt: ' + item.charges.used : sp.conc ? 'Concentration' : '', tags: [sp.conc && 'Concentration', item?.unconfirmed && 'unbestätigt'].filter(Boolean),
      acts: [{ l: 'Cast', icon: 'spells', k: 'vio', fn: () => open('cast', { spellId: sp.id }) }] });
  }
  // Eingebaute Features mit Action Economy (z. B. Rage)
  const HANDLED = ['r-cunning', 'r-steady', 'at-legerdemain', 'd-flight', 'r-uncanny', 'at-thief', 'r-luck', 'd-breath'];
  for (const f of D.feats) {
    if (!f.active || HANDLED.includes(f.id) || !['action', 'bonus', 'reaction', 'free'].includes(f.econ)) continue;
    if (out.some(e => e.key === 'b-' + f.id)) continue;
    const mx = f.uses ?? null;
    out.push({ key: 'b-' + f.id, name: f.name, origin: f.origin + ' L' + f.lvl, econ: f.econ, desc: f.desc, req: f.req,
      uses: mx != null ? useCount(f.id, mx) : null, recharge: mx != null ? f.recharge : null, tags: [],
      acts: f.econ === 'free' ? [] : [{ l: 'Use', icon: 'check', fn: () => { if (mx != null) { if ((S.used[f.id] || 0) >= mx) { toast('Keine Uses mehr übrig.'); return; } upd(s => { s.used[f.id] = (s.used[f.id] || 0) + 1; }); } spend(f.econ); } }] });
  }
  // Homebrew / Feats / Item-Actions
  for (const f of D.customFeats) {
    if (f.active === false || (f.minLevel && L < f.minLevel)) continue;
    if (f.itemId && !S.items.some(i => i.id === f.itemId && i.equipped)) continue;
    if (!f.econ || f.econ === 'none') continue;
    const mx = maxUses(f, L, D.P);
    const dice = evalScale(f.dice, L, D.P);
    const dc = f.save ? { v: f.dcMode === 'spell' ? D.spellDC.v : f.dcMode === 'breath' ? D.breathDC.v : +f.dc || null } : null;
    const atk = f.atkMode === 'spell' ? D.spellAtk.v : f.atkMode === 'fixed' ? +f.atk : f.atkMode === 'dex' ? (D.mods.dex.v ?? 0) + D.P : null;
    out.push({ key: 'f-' + f.id, name: f.name, origin: (f.origin || 'Eigener Eintrag') + (f.tag === 'homebrew' ? ' · Homebrew' : f.tag === 'dm' ? ' · DM' : ''), econ: f.econ, desc: f.desc, req: f.prereq, range: f.range,
      atk, dc: f.save ? dc : null, saveAb: f.save ? f.save.toUpperCase() : null, dmg: dice, dtype: f.dtype, k: f.tag === 'homebrew' ? 'hb' : '',
      uses: mx != null ? useCount(f.id, mx) : null, recharge: mx != null ? f.recharge : null, tags: [f.tag === 'homebrew' && 'Homebrew'].filter(Boolean),
      acts: [
        atk != null && { l: 'Attack', icon: 'dice', fn: () => { spend(f.econ); rollCheck(roll, f.name, atk, 'attack'); } },
        dice && { l: f.heal ? 'Healing' : 'Damage', icon: 'dice', k: f.heal ? 'em' : 'red', fn: () => { roll([{ label: f.name, formula: dice }], { label: f.name + (f.heal ? ' (Healing)' : ' Damage'), kind: f.heal ? 'heal' : 'damage', note: f.save ? `${f.save.toUpperCase()}-Save DC ${dc.v ?? '?'}` : '' }); } },
        { l: 'Use', icon: 'check', fn: () => { if (mx != null) { if ((S.used[f.id] || 0) >= mx) { toast('Keine Uses mehr übrig.'); return; } upd(s => { s.used[f.id] = (s.used[f.id] || 0) + 1; }); } spend(f.econ); } },
      ].filter(Boolean) });
  }
  // Passive
  const passives = D.feats.filter(f => f.active && f.econ === 'passive' && !['r-sub', 'd-ancestry', 'at-spell'].includes(f.id) && !f.id.includes('asi'));
  for (const f of passives) {
    let desc = f.desc, extra = {};
    if (f.id === 'r-sneak') { desc = f.desc + ' Im Attack-Dialog zuschaltbar.'; extra = { dmg: D.sneak.v + 'd6', tags: S.turn.sneak ? ['In diesem Turn genutzt'] : ['Verfügbar'], k: 'dmg' }; }
    if (f.id === 'r-mastery' || f.id === 'b-mastery') desc = 'Gewählt: ' + (c.mastery.filter(Boolean).join(', ') || 'noch keine') + '. ' + f.desc;
    if (f.id === 'r-expertise') desc = 'Expertise: ' + c.expertise.map(k => k).join(', ') + '. ' + f.desc;
    if (f.id === 'd-resist') desc = 'Resistance gegen ' + (c.ancestry || 'Acid') + '-Damage.';
    out.push({ key: 'p-' + f.id, name: f.name, origin: f.origin + ' L' + f.lvl, econ: 'passive', desc, ...extra, acts: [] });
  }
  for (const it of D.eq) {
    if (it.grants?.acBonus) out.push({ key: 'ip-' + it.id, name: it.name, origin: 'Item', econ: 'passive', desc: 'AC ' + sgn(+it.grants.acBonus), acts: [] });
    if (it.grants?.resist?.length) out.push({ key: 'ir-' + it.id, name: it.name, origin: 'Item', econ: 'passive', desc: 'Resistance: ' + it.grants.resist.join(', '), acts: [] });
  }
  for (const f of D.customFeats) if ((f.econ === 'passive' || f.econ === 'none' || !f.econ) && f.active !== false && !(f.minLevel && L < f.minLevel)) out.push({ key: 'fp-' + f.id, name: f.name, origin: f.origin || 'Eigener Eintrag', econ: 'passive', desc: f.desc, k: f.tag === 'homebrew' ? 'hb' : '', acts: [] });
  // Standard
  for (const a of STD_ACTIONS) {
    const e = { key: 'std-' + a.name, name: a.name, origin: 'Rules 2024', econ: a.econ, desc: a.desc, std: true, acts: [] };
    if (a.name === 'Move') { e.desc = 'Speed ' + (D.speed.v ?? '—') + ' ft. ' + a.desc; e.acts = [{ l: S.turn.move ? 'Moved' : 'Mark Movement', icon: 'run', fn: () => upd(s => { s.turn.move = !s.turn.move; }) }]; }
    else if (a.name === 'Opportunity Attack') e.acts = [{ l: 'Use', icon: 'check', fn: () => spend('reaction') }];
    else if (a.name === 'Hide') e.acts = [{ l: 'Stealth', icon: 'dice', fn: () => { spend('action'); rollCheck(roll, 'Hide (Stealth)', D.skills.stealth.v, 'check', 0, 'DC 15'); } }];
    else if (['action', 'bonus', 'reaction'].includes(a.econ) && a.name !== 'Attack') e.acts = [{ l: 'Use', icon: 'check', fn: () => spend(a.econ) }];
    out.push(e);
  }
  return out;
}

const GROUPS = [['action', 'Action', 'bolt'], ['bonus', 'Bonus', 'star'], ['reaction', 'Reaction', 'shield'], ['more', 'Mehr', 'eye']];
const MORE = [['movement', 'Movement'], ['passive', 'Passive Features'], ['free', 'Free / Object Interactions']];

export function EntryCard({ e }) {
  const [open, setOpen] = useState(false);
  const main = e.acts[0];
  return <article className={'ent ' + (e.k || '') + (e.dim ? ' dim' : '') + (open ? ' open' : '')}>
    <div className="ent-row">
      <button type="button" className="ent-h" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className="ent-n">{e.name}<small>{e.origin}</small></span>
        <span className="ent-q">
          {e.atk != null && <span className="q atk">{sgn(e.atk)}<small>Hit</small></span>}
          {e.dc && <span className="q dc">{e.dc.v ?? '?'}<small>{e.saveAb || ''} DC</small></span>}
          {e.dmg && <span className={'q dmg' + (e.k === 'heal' ? ' heal' : '')}>{e.dmg}<small>{e.dtype || ''}</small></span>}
        </span>
      </button>
    </div>
    {(e.uses || main || (e.tags || []).length > 0) && <div className="ent-m">
      {e.uses && <span className="uses"><Pips max={e.uses.max} used={e.uses.used} onToggle={e.uses.onToggle} /><small>{e.uses.max - e.uses.used}/{e.uses.max}</small></span>}
      {(e.tags || []).map(t => <Chip key={t} k={t === 'unbestätigt' ? 'uc' : t === 'Homebrew' ? 'hb' : ''}>{t}</Chip>)}
      <div className="sp" />
      {e.acts.slice(0, open ? 9 : 1).map((a, i) => <Btn key={i} k={'sm ' + (a.k || '')} icon={a.icon} onClick={a.fn}>{a.l}</Btn>)}
      {!open && e.acts.length > 1 && <button type="button" className="more" onClick={() => setOpen(true)} aria-label="Weitere Optionen">+{e.acts.length - 1}</button>}
    </div>}
    {open && <div className="ent-x">
      {e.desc && <p className="ent-d">{e.desc}</p>}
      <div className="chips wrap">
        <Chip>{ECON[e.econ]}</Chip>{e.range && <Chip>Range {e.range}</Chip>}{e.recharge && <Chip>Recharge: {RECHARGE[e.recharge] || e.recharge}</Chip>}
      </div>
      {e.req && <p className="sm muted">Voraussetzung: {e.req}</p>}
    </div>}
  </article>;
}

export default function Combat() {
  const { S, D, upd, roll, open, toast } = useApp();
  const [g, setG] = useState('action');
  const [showStd, setShowStd] = useState(false);
  const all = useEntries();
  const T = S.turn, tr = S.c.settings.tracking;
  const inG = (e, grp) => grp === 'more' ? ['movement', 'passive', 'free'].includes(e.econ) : e.econ === grp;
  const vis = e => showStd || !e.std || ['movement', 'free'].includes(e.econ);
  const stdCount = all.filter(e => inG(e, g) && e.std && !['movement', 'free'].includes(e.econ)).length;
  const conc = S.conc ? S.spells.find(s => s.id === S.conc) : null;
  const nextTurn = () => upd(s => {
    s.turn = { action: false, bonus: false, reaction: false, move: false, sneak: false, steady: false, round: (s.turn.round || 1) + 1 };
    for (const f of s.feats) if (f.recharge === 'turn') s.used[f.id] = 0;
    for (const i of s.items) if (i.charges?.recharge === 'turn') i.charges.used = 0;
  });
  const list = all.filter(e => inG(e, g) && vis(e));
  return <div className="page combat">
    <div className="cbar">
      <HpCard compact />
      <div className="cstats">
        <button type="button" className="cs" onClick={() => open('override', { k: 'ac', label: 'Armor Class', calc: D.ac })}><small>AC</small><b>{D.ac.v ?? '—'}</b></button>
        <button type="button" className="cs" onClick={() => rollCheck(roll, 'Initiative', D.init.v, 'init')}><small>Initiative</small><b>{sgn(D.init.v)}</b></button>
        <div className="cs"><small>Speed</small><b>{D.speed.v ?? '—'}</b></div>
        {/rogue/i.test(S.c.cls) && <div className="cs"><small>Sneak</small><b className={T.sneak ? 'used' : ''}>{D.sneak.v}d6</b></div>}
        {D.isAT && <div className="cs vio"><small>Spell DC</small><b>{D.spellDC.v ?? '—'}</b></div>}
      </div>
    </div>
    {conc && <div className="concbar"><Icon n="spells" s={16} /> Concentration: <b>{conc.name}</b><div className="sp" /><Btn k="sm ghost" onClick={() => upd(s => { s.conc = null; })}>Beenden</Btn></div>}
    {tr && <div className="turn">
      <span className="rnd">Round <b>{T.round || 1}</b></span>
      <div className="turn-chips">
        {[['action', 'Action'], ['bonus', 'Bonus'], ['reaction', 'Reaction'], ['move', 'Move']].map(([k, l]) =>
          <button type="button" key={k} className={'tp' + (T[k] ? ' used' : '')} aria-pressed={!!T[k]} onClick={() => upd(s => { s.turn[k] = !s.turn[k]; })}>{l}</button>)}
        {/rogue/i.test(S.c.cls) && <button type="button" className={'tp sn' + (T.sneak ? ' used' : '')} aria-pressed={T.sneak} onClick={() => upd(s => { s.turn.sneak = !s.turn.sneak; })}>Sneak</button>}
      </div>
      <Btn k="gold sm" icon="next" onClick={() => { nextTurn(); toast('Neuer Zug: Action, Bonus Action, Reaction, Movement und Sneak Attack sind wieder frei.'); }}>Next Turn</Btn>
    </div>}
    <div className="gtabs" role="tablist">
      {GROUPS.map(([k, l, ic]) => { const n = all.filter(e => inG(e, k) && !e.std).length; return <button type="button" role="tab" aria-selected={g === k} key={k} className={g === k ? 'on' : ''} onClick={() => setG(k)}><Icon n={ic} s={16} /><span>{l}</span>{n > 0 && <i>{n}</i>}</button>; })}
    </div>
    <div className="ents">
      {g !== 'more' ? <>
        {list.length === 0 && <p className="muted pad">Nichts in dieser Kategorie.</p>}
        {list.map(e => <EntryCard key={e.key} e={e} />)}
      </> : MORE.map(([k, l]) => { const l2 = list.filter(e => e.econ === k); return l2.length ? <React.Fragment key={k}><h4 className="gh">{l}</h4>{l2.map(e => <EntryCard key={e.key} e={e} />)}</React.Fragment> : null; })}
    </div>
    {stdCount > 0 && <button type="button" className="linkbtn" onClick={() => setShowStd(x => !x)}>{showStd ? 'Standard-Aktionen ausblenden' : `Standard-Aktionen anzeigen (Dodge, Help, Ready …)`}</button>}
    <div className="row gap center wrap"><Btn k="sm ghost" icon="cup" onClick={() => open('shortRest')}>Short Rest</Btn><Btn k="sm ghost" icon="moon" onClick={() => open('longRest')}>Long Rest</Btn><Btn k="sm ghost" icon="plus" onClick={() => open('homebrew', { preset: { cat: 'action', econ: g === 'more' ? 'passive' : g } })}>Eigene Action</Btn></div>
  </div>;
}
