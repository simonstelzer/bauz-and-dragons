// Regellogik: berechnet alle abgeleiteten Werte aus Charakterdaten + statischen Regeldaten
import { ABIL, SKILLS, pbFor, sneakDice, breathDice, atRow, slotMax, CLASS_FEATS, SUBCLASS_FEATS, SPECIES_FEATS, LEGACIES } from '../rules/rules2024.js';
import { sgn } from './util.js';

/* ---------- Abgeleitete Werte ---------- */
export function evalScale(expr, L, PB) {
  if (expr == null || expr === '') return null;
  const s = String(expr).replace(/\{L\}/g, L).replace(/\{PB\}/g, PB).replace(/\{HL\}/g, Math.max(1, Math.floor(L / 2)));
  return s;
}
export function maxUses(f, L, PB) {
  if (f.maxMode === 'pb') return PB;
  if (f.maxMode === 'level') return L;
  if (f.maxMode === 'half') return Math.max(1, Math.floor(L / 2));
  if (f.maxMode === 'none') return null;
  return f.maxUses == null || f.maxUses === '' ? null : +f.maxUses;
}

export function derive(S) {
  const c = S.c, L = c.level, ov = c.ov || {};
  const has = k => ov[k] != null && ov[k] !== '';
  const V = (k, v, src) => has(k) ? { v: +ov[k], ov: true, calc: v, src, conf: c.confirmed?.[k] } : { v, ov: false, src, conf: c.confirmed?.[k] };
  const pb = V('pb', pbFor(L), 'Level ' + L);
  const P = pb.v;
  const mods = {};
  for (const [k] of ABIL) {
    const a = c.abil[k];
    const base = a.score != null && a.score !== '' ? Math.floor((+a.score - 10) / 2) : (a.mod != null && a.mod !== '' ? +a.mod : null);
    mods[k] = V('mod.' + k, base, a.score != null && a.score !== '' ? 'Score ' + a.score : (base != null ? 'aus bestätigten Werten' : 'nicht eingetragen'));
  }
  const m = k => mods[k].v;
  // Item-Boni
  const eq = S.items.filter(i => i.equipped && (i.attune?.req !== 'yes' || i.attune?.on));
  const saves = {};
  for (const [k] of ABIL) {
    const prof = !!c.saveProf[k] || (L >= 15 && (k === 'wis' || k === 'cha'));
    const b = m(k) == null ? null : m(k) + (prof ? P : 0) + eq.reduce((a, i) => a + (+i.grants?.saveBonus || 0), 0);
    saves[k] = { ...V('save.' + k, b, prof ? 'Proficient' : ''), prof };
  }
  const skills = {};
  for (const [k, , ab] of SKILLS) {
    const p = c.skills[k]?.p;
    const b = m(ab) == null || p == null ? null : m(ab) + (p === 2 ? 2 * P : p === 1 ? P : 0);
    skills[k] = { ...V('skill.' + k, b, p === 2 ? 'Expertise' : p === 1 ? 'Proficient' : p == null ? 'Proficiency unbekannt' : ''), p, ab };
  }
  // AC
  const armor = eq.find(i => i.type === 'armor' && i.armor?.kind !== 'shield');
  const shield = eq.find(i => i.type === 'armor' && i.armor?.kind === 'shield');
  let ac = null, acSrc = '';
  if (m('dex') != null) {
    if (armor) {
      const k = armor.armor.kind, cap = k === 'heavy' ? 0 : k === 'medium' ? 2 : 99;
      ac = (+armor.armor.base || 10) + Math.min(m('dex'), cap); acSrc = armor.name;
    } else if (/barbarian/i.test(c.cls || '') && m('con') != null) { ac = 10 + m('dex') + m('con'); acSrc = 'Unarmored Defense: 10 + Dex + Con'; }
    else { ac = 10 + m('dex'); acSrc = 'Ohne Armor: 10 + Dex'; }
    if (shield) { ac += +shield.armor.base || 2; acSrc += ' + Shield'; }
    if (armor && S.feats.some(f => f.active !== false && /^defense$/i.test((f.name || '').trim()))) { ac += 1; acSrc += ' + Defense +1'; }
    const ib = eq.reduce((a, i) => a + (+i.grants?.acBonus || 0), 0) + S.feats.filter(f => f.active !== false).reduce((a, f) => a + (+f.acBonus || 0), 0);
    if (ib) { ac += ib; acSrc += ' + Boni ' + sgn(ib); }
  }
  const acV = V('ac', ac, acSrc || 'Dex unbekannt');
  const alert = (S.feats || []).some(f => f.active !== false && /^alert\b/i.test((f.name || '').trim()));
  const init = V('init', m('dex') == null ? null : m('dex') + (alert ? P : 0), alert ? 'Dex-Modifier + Proficiency Bonus (Alert)' : 'Dex-Modifier');
  const fast = /barbarian/i.test(c.cls || '') && L >= 5 && !(armor && armor.armor.kind === 'heavy') ? 10 : 0;
  const speed = V('speed', (+c.baseSpeed || 30) + fast - (c.exhaustion || 0) * 5, (c.species || 'Base') + ' ' + (c.baseSpeed || 30) + ' ft' + (fast ? ' + Fast Movement' : '') + (c.exhaustion ? ' − Exhaustion' : ''));
  const pp = V('pp', skills.perception.v == null ? null : 10 + skills.perception.v, '10 + Perception');
  const hpMax = V('hpMax', c.hp.max == null || c.hp.max === '' ? null : +c.hp.max, 'eingetragen');
  // Spellcasting
  const isAT = /arcane trickster/i.test(c.subclass || '') && L >= 3;
  const spellAtk = V('spellAtk', m('int') == null ? null : m('int') + P, 'INT + PB');
  const spellDC = V('spellDC', m('int') == null ? null : 8 + m('int') + P, '8 + INT + PB');
  const row = isAT ? atRow(L) : null;
  const slots = [1, 2, 3, 4].map(l => ({ l, max: isAT ? slotMax(L, l) : 0, used: S.slotsUsed[l] || 0 })).filter(s => s.max > 0 || s.used > 0);
  // Dragonborn
  const isDB = /dragonborn/i.test(c.species || '');
  const breathDC = V('breathDC', m('con') == null ? null : 8 + m('con') + P, '8 + CON + PB');
  const breath = { dice: breathDice(L) + 'd10', max: has('breathUses') ? +ov.breathUses : P, used: S.used['d-breath'] || 0, type: c.ancestry || 'Acid' };
  const sneak = V('sneak', sneakDice(L), 'Level ' + L);
  const pick = (map, val, kind) => Object.entries(map).filter(([k]) => (val || '').toLowerCase().includes(k)).flatMap(([, [origin, list]]) => list.map(f => ({ ...f, origin, kind })));
  const feats = [...pick(CLASS_FEATS, c.cls, 'class'), ...pick(SUBCLASS_FEATS, c.subclass, 'subclass'), ...pick(SPECIES_FEATS, c.species, 'species')]
    .map(f => ({ ...f, desc: typeof f.desc === 'function' ? f.desc(L, c) : f.desc, uses: typeof f.uses === 'function' ? f.uses(L) : f.uses, active: L >= f.lvl }));
  const builtinNames = new Set(feats.map(f => f.name));
  const customFeats = S.feats.filter(f => !(f.tag !== 'homebrew' && builtinNames.has(f.name)));
  const isTief = /tiefling/i.test(c.species || '');
  const resist = [...(isDB ? [{ n: c.ancestry || 'Acid', src: 'Dragonborn' }] : []), ...(isTief && LEGACIES[c.legacy] ? [{ n: LEGACIES[c.legacy].res, src: 'Tiefling (' + c.legacy + ')' }] : []), ...c.resist.map(r => ({ n: r.n, src: r.src || 'eigener Eintrag', id: r.id })),
    ...eq.flatMap(i => (i.grants?.resist || []).map(n => ({ n, src: i.name })))];
  const conMod = m('con');
  return {
    L, pb, P, mods, m, saves, skills, ac: acV, init, speed, pp, hpMax, spellAtk, spellDC, isAT, row, slots, isDB, breathDC, breath,
    sneak, feats, customFeats, resist, conMod, hdTotal: L, hdDie: +c.hdDie || 8, eq,
    cantripMax: row ? row[0] : 0, prepMax: row ? row[1] : 0, maxSpellLvl: slots.filter(s => s.max).length,
  };
}

