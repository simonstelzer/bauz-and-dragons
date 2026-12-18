// Versioniertes Datenschema, Migration und Import-Validierung (kein UI, kein Storage)
import { ABIL, SKILLS } from '../rules/rules2024.js';
import { uid, clone } from './util.js';

export const APP_ID = 'bauz-and-dragons';
export const SCHEMA = 2;            // Version des gespeicherten Gesamtformats
export const LEGACY_APP_IDS = ['bauz-companion'];

/** Leere Charaktervorlage – enthält nur Struktur, keine erfundenen Werte. */
export function blankCharacter(over = {}) {
  return {
    id: uid('ch'), createdAt: Date.now(), updatedAt: Date.now(),
    c: {
      name: 'Neuer Charakter', species: '', cls: '', subclass: '', level: 1, ruleset: '2024',
      xp: null, background: '', alignment: '', player: '', ancestry: '', baseSpeed: 30,
      abil: Object.fromEntries(ABIL.map(([k]) => [k, { score: null, mod: null }])),
      skills: Object.fromEntries(SKILLS.map(([k]) => [k, { p: 0 }])),
      saveProf: Object.fromEntries(ABIL.map(([k]) => [k, false])),
      confirmed: {}, ov: {},
      hp: { max: null, cur: null, temp: 0 }, hdUsed: 0, hdDie: 8, death: { s: 0, f: 0 }, insp: false, exhaustion: 0, conditions: [],
      langs: [], tools: [], profs: '', resist: [], immun: [], expertise: [], mastery: ['', ''],
      flavor: { traits: '', ideals: '', bonds: '', flaws: '', age: '', height: '', weight: '', eyes: '', skin: '', hair: '', appearance: '', allies: '' },
      settings: { ttFocus: false, tracking: true },
    },
    portrait: '',
    used: {}, slotsUsed: { 1: 0, 2: 0, 3: 0, 4: 0 },
    spells: [], items: [], feats: [], money: { cp: null, sp: null, ep: null, gp: null, pp: null },
    turn: { action: false, bonus: false, reaction: false, move: false, sneak: false, steady: false, round: 1 },
    conc: null, rolls: [],
    j: { sessions: [], quests: [], npcs: [], locations: [], dungeons: [], loot: [], backstory: '', notes: '' },
    ...over,
  };
}

/** Füllt fehlende Felder mit der leeren Vorlage auf, ohne vorhandene Werte zu ändern. */
export function fillCharacter(ch) {
  const base = blankCharacter();
  const fill = (t, s) => {
    for (const k in s) {
      if (t[k] === undefined) t[k] = clone(s[k]);
      else if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) && t[k] && typeof t[k] === 'object' && !Array.isArray(t[k])) fill(t[k], s[k]);
    }
  };
  const out = clone(ch);
  delete out.schema; delete out.savedAt;
  fill(out, base);
  if (!out.id) out.id = uid('ch');
  return out;
}

export function newRoot(chars = []) {
  const list = Array.isArray(chars) ? chars : [chars];
  return { app: APP_ID, schema: SCHEMA, savedAt: 0, activeId: list[0]?.id ?? null, order: list.map(c => c.id), chars: Object.fromEntries(list.map(c => [c.id, c])) };
}

/** Migriert beliebige bekannte Formate auf das aktuelle Gesamtformat. */
export function migrateRoot(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Keine gültigen Daten');
  if (raw.schema > SCHEMA) throw new Error(`Datenformat v${raw.schema} ist neuer als diese App (v${SCHEMA}).`);
  // v2: Gesamtformat mit mehreren Charakteren
  if (raw.chars && typeof raw.chars === 'object') {
    const chars = Object.values(raw.chars).map(fillCharacter);
    const r = newRoot(chars);
    r.order = (raw.order || []).filter(id => r.chars[id]).concat(chars.map(c => c.id).filter(id => !(raw.order || []).includes(id)));
    r.activeId = raw.activeId != null && r.order.includes(raw.activeId) ? raw.activeId : (r.order[0] ?? null);
    r.savedAt = raw.savedAt || 0;
    return r;
  }
  // v1: einzelner Charakterzustand (erste Artefakt-Version) oder dessen Export
  const v1 = raw.data && raw.data.c ? raw.data : raw;
  if (v1.c) { const ch = fillCharacter(v1); const r = newRoot(ch); r.savedAt = v1.savedAt || 0; return r; }
  throw new Error('Unbekanntes Datenformat');
}

function checkChar(c, i = '') {
  const e = [];
  if (!c || typeof c !== 'object' || !c.c) return ['Charakter' + i + ': Daten (c) fehlen'];
  if (typeof c.c.name !== 'string') e.push('Charakter' + i + ': Name fehlt');
  if (!(c.c.level >= 1 && c.c.level <= 20)) e.push('Charakter' + i + ': Level muss 1–20 sein');
  for (const k of ['spells', 'items', 'feats']) if (c[k] != null && !Array.isArray(c[k])) e.push('Charakter' + i + ': ' + k + ' ist keine Liste');
  return e;
}

/** Prüft eine Import-Datei. Liefert {kind:'backup'|'character', chars, errors, schema}. */
export function parseImport(obj) {
  const errors = [];
  if (!obj || typeof obj !== 'object') return { errors: ['Kein JSON-Objekt'], chars: [] };
  if (obj.app && obj.app !== APP_ID && !LEGACY_APP_IDS.includes(obj.app)) errors.push('Unbekannte App-Kennung: ' + obj.app);
  const schema = obj.schema ?? obj.data?.schema;
  if (schema > SCHEMA) errors.push(`Datei hat Schema v${schema}, diese App kennt v${SCHEMA}.`);
  let kind, list = [];
  if (obj.type === 'items') {
    if (!Array.isArray(obj.items)) errors.push('Inventar-Update ohne Items');
    if (errors.length) return { errors, chars: [] };
    return { kind: 'items', errors: [], schema, chars: [], target: obj.target || '', items: obj.items, update: obj.update || [], langs: obj.langs || [], feats: obj.feats || [] };
  }
  if (obj.type === 'character' && obj.character) { kind = 'character'; list = [obj.character]; }
  else {
    const d = obj.data || obj;
    if (d.chars) { kind = 'backup'; list = Object.values(d.chars); }
    else if (d.c) { kind = 'character'; list = [d]; }
    else errors.push('Weder Backup noch Charakter gefunden');
  }
  list.forEach((c, i) => errors.push(...checkChar(c, list.length > 1 ? ' ' + (i + 1) : '')));
  if (errors.length) return { errors, chars: [] };
  return { kind, errors: [], schema, chars: list.map(fillCharacter), root: kind === 'backup' ? migrateRoot(obj.data || obj) : null };
}

// Inventar-Update in einen bestehenden Charakter übernehmen (Items mit gleicher id werden nicht doppelt angelegt)
export function applyItemsPatch(root, chk) {
  const t = (chk.target || '').toLowerCase();
  const id = root.order.find(i => t && (root.chars[i].c.name || '').toLowerCase().startsWith(t)) || root.activeId;
  const ch = root.chars[id];
  let added = 0, updated = 0, skipped = 0;
  for (const it of chk.items) {
    if (ch.items.some(x => x.id === it.id)) { skipped++; continue; }
    ch.items.push(it); added++;
  }
  for (const u of chk.update) {
    const x = ch.items.find(i => i.id === u.id);
    if (x) { Object.assign(x, u); updated++; }
  }
  for (const f of chk.feats || []) {
    if (ch.feats.some(x => x.id === f.id || (x.name || '').toLowerCase() === (f.name || '').toLowerCase())) { skipped++; continue; }
    ch.feats.push(f); added++;
  }
  for (const n of chk.langs || []) {
    if ((ch.c.langs || []).some(l => l.n.toLowerCase() === n.toLowerCase())) continue;
    (ch.c.langs = ch.c.langs || []).push({ id: uid('l'), n, src: 'Import' }); added++;
  }
  return { id, name: ch.c.name, added, updated, skipped };
}
export const exportBackup = root => JSON.stringify({ app: APP_ID, type: 'backup', schema: SCHEMA, exportedAt: new Date().toISOString(), data: root }, null, 1);
export const exportCharacter = ch => JSON.stringify({ app: APP_ID, type: 'character', schema: SCHEMA, exportedAt: new Date().toISOString(), character: ch }, null, 1);
