import React, { useState } from 'react';
import { useApp, Sheet, Btn, IconBtn, Icon, Chip, Field, Seg } from '../components/ui.jsx';
import { ABIL, SKILLS, LEGACIES, CLASS_FEATS, SUBCLASS_FEATS, SPECIES_FEATS, SUBCLASS_OF } from '../rules/rules2024.js';
import { parseImport, applyItemsPatch, exportBackup, exportCharacter, newRoot, uid, clone, todayISO } from '../domain/index.js';
import { createEmptyCharacter } from '../data/createEmptyCharacter.js';
import { saveTextFile, copyText, shareTextFile } from '../platform/files.js';

const fmtTime = t => t ? new Date(t).toLocaleString([], { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
const slug = s => (s || 'charakter').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Export-Helfer, auch vom Level-up genutzt. */
export function useExport() {
  const { root, S, toast } = useApp();
  const run = async (name, text) => {
    try { await saveTextFile(name, text); toast('Datei gespeichert: ' + name); return true; }
    catch {
      try { await copyText(text); toast('Download nicht möglich – Backup stattdessen in die Zwischenablage kopiert.'); return true; }
      catch { toast('Download und Kopieren blockiert. Nutze „Backup anzeigen“ und kopiere den Text manuell.'); return false; }
    }
  };
  const share = async (name, text, title) => {
    const r = await shareTextFile(name, text, title);
    if (r === 'abort') return;
    if (r) { toast('Geteilt. Empfänger: Settings → Speicher & Backup → Datei wählen.'); return; }
    try { await copyText(text); toast('Teilen hier nicht möglich – in die Zwischenablage kopiert. Einfach in WhatsApp, Mail o. Ä. einfügen.'); }
    catch { await run(name, text); }
  };
  return {
    share: (ch = S) => share(slug(ch.c.name) + '-' + todayISO() + '.json', exportCharacter(ch), ch.c.name + ' – Bauz & Dragons'),
    shareAll: () => share('bauz-and-dragons-backup-' + todayISO() + '.json', exportBackup(root), 'Bauz & Dragons Backup'),
    all: () => run('bauz-and-dragons-backup-' + todayISO() + '.json', exportBackup(root)),
    char: (ch = S) => run(slug(ch.c.name) + '-' + todayISO() + '.json', exportCharacter(ch)),
  };
}

export function SettingsSheet({ onClose, tab = 'char' }) {
  const { S, upd } = useApp();
  const [t, setT] = useState(tab);
  return <Sheet title="Character Settings" onClose={onClose} wide>
    <Seg k="sm" value={t} onChange={setT} opts={[['char', 'Charakter'], ['chars', 'Charaktere'], ['backup', 'Speicher & Backup'], ['ov', 'Overrides'], ['opt', 'Optionen']]} />
    {t === 'char' && <CharForm />}
    {t === 'chars' && <CharList />}
    {t === 'ov' && <OvList />}
    {t === 'backup' && <Backup />}
    {t === 'opt' && <div className="form">
      <label className="tog"><input type="checkbox" checked={S.c.settings.tracking} onChange={e => upd(s => { s.c.settings.tracking = e.target.checked; })} /><span>Action-Economy-Tracking im Combat</span><em>Action, Bonus Action, Reaction und Movement pro Runde.</em></label>
      <label className="tog"><input type="checkbox" checked={S.c.settings.ttFocus} onChange={e => upd(s => { s.c.settings.ttFocus = e.target.checked; })} /><span>Thieves' Tools als Spellcasting Focus anzeigen</span><em>Laut deiner Vorgabe. Bitte mit dem PHB-2024-Text oder deinem DM abgleichen.</em></label>
      <Field label="Hit Die" k="half"><select value={S.c.hdDie || 8} onChange={e => upd(s => { s.c.hdDie = +e.target.value; })}>{[6, 8, 10, 12].map(d => <option key={d} value={d}>d{d}</option>)}</select></Field>
      <p className="hint"><Icon n="info" s={14} />Regelbasis: D&D 2024 / SRD 5.2.1. Texte sind eigene Kurzfassungen. Kennzeichnung: <span className="bdg ok">✓</span> bestätigt, <span className="bdg ov">OV</span> Override, <span className="bdg uc">unbestätigt</span>, <span className="chip hb">Homebrew</span>, <span className="chip gold">DM-Entscheidung</span>.</p>
    </div>}
  </Sheet>;
}

const known = (v, k, map) => !v[k] || Object.keys(map).some(x => v[k].toLowerCase().includes(x));
function PickOrText({ id, value, onChange, opts }) {
  const match = opts.find(o => o.toLowerCase() === (value || '').toLowerCase());
  const [custom, setCustom] = useState(!!value && !match);
  return <>
    <select id={id} value={custom ? '__other' : (match || '')} onChange={e => { const x = e.target.value; if (x === '__other') { setCustom(true); onChange(''); } else { setCustom(false); onChange(x); } }}>
      <option value="">– wählen –</option>{opts.map(o => <option key={o}>{o}</option>)}<option value="__other">Andere (eigene Eingabe) …</option>
    </select>
    {custom && <input aria-label="Eigene Eingabe" value={value || ''} placeholder="Name eingeben" onChange={e => onChange(e.target.value)} style={{ marginTop: 6 }} />}
  </>;
}

function CharForm() {
  const { S, upd, toast, open } = useApp();
  const c = S.c;
  const [v, setV] = useState({ name: c.name, species: c.species, cls: c.cls, subclass: c.subclass, xp: c.xp, ancestry: c.ancestry, legacy: c.legacy || '', baseSpeed: c.baseSpeed });
  const set = (k, x) => setV(o => ({ ...o, [k]: x }));
  const save = e => { e?.preventDefault(); upd(s => Object.assign(s.c, v)); toast('Gespeichert.'); };
  return <form className="form" onSubmit={save}>
    <Field label="Name"><input id="cf-name" value={v.name} onChange={e => set('name', e.target.value)} /></Field>
    <Field label="Species" k="half"><PickOrText id="cf-sp" value={v.species} onChange={x => set('species', x)} opts={Object.values(SPECIES_FEATS).map(x => x[0])} /></Field>
    {/dragonborn/i.test(v.species || '') && <Field label="Draconic Ancestry (Damage Type)" k="half"><select id="cf-anc" value={v.ancestry || ''} onChange={e => set('ancestry', e.target.value)}><option value="">—</option>{['Acid', 'Cold', 'Fire', 'Lightning', 'Poison'].map(x => <option key={x}>{x}</option>)}</select></Field>}
    {/tiefling/i.test(v.species || '') && <Field label="Fiendish Legacy" k="half"><select id="cf-leg" value={v.legacy || ''} onChange={e => set('legacy', e.target.value)}><option value="">– nicht gewählt –</option>{Object.keys(LEGACIES).map(x => <option key={x}>{x}</option>)}</select></Field>}
    <Field label="Class" k="half"><PickOrText id="cf-cls" value={v.cls} onChange={x => { set('cls', x); set('subclass', ''); }} opts={Object.values(CLASS_FEATS).map(x => x[0])} /></Field>
    <Field label="Subclass" k="half"><PickOrText id="cf-sub" value={v.subclass} onChange={x => set('subclass', x)} opts={Object.entries(SUBCLASS_FEATS).filter(([k]) => { const ck = Object.keys(CLASS_FEATS).find(c => (v.cls || '').toLowerCase().includes(c)); return !ck || SUBCLASS_OF[k] === ck; }).map(([, x]) => x[0])} /></Field>
    {!known(v, 'cls', CLASS_FEATS) || !known(v, 'species', SPECIES_FEATS) || (v.subclass && !known(v, 'subclass', SUBCLASS_FEATS)) ? <p className="hint"><Icon n="info" s={14} />Für eigene Einträge kennt die App noch keine Regeln – Features bitte selbst unter Features → Eigene anlegen.</p> : null}
    <Field label="XP" k="half"><input id="cf-xp" type="number" value={v.xp ?? ''} placeholder="nicht eingetragen" onChange={e => set('xp', e.target.value === '' ? null : +e.target.value)} /></Field>
    <Field label="Base Speed (ft)" k="half"><input id="cf-spd" type="number" value={v.baseSpeed} onChange={e => set('baseSpeed', +e.target.value || 30)} /></Field>
    <div className="row gap"><span className="muted sm">Level {c.level} · Ruleset {c.ruleset}</span><Btn k="sm" icon="up" onClick={() => open('levelUp')}>Level ändern</Btn><div className="sp" /><Btn k="gold" icon="check" onClick={save}>Speichern</Btn></div>
  </form>;
}

function CharList() {
  const { root, updRoot, open, toast } = useApp();
  const ex = useExport();
  const list = root.order.map(id => root.chars[id]).filter(Boolean);
  const add = ch => { updRoot(r => { r.chars[ch.id] = ch; r.order.push(ch.id); r.activeId = ch.id; }); toast((ch.c.name || 'Charakter') + ' angelegt und aktiviert.'); };
  return <div className="form">
    <ul className="chars">{list.map(ch => <li key={ch.id} className={ch.id === root.activeId ? 'on' : ''}>
      <span className="av">{ch.portrait ? <img src={ch.portrait} alt="" /> : <Icon n="overview" s={16} />}</span>
      <span className="cn"><b>{ch.c.name || 'Unbenannt'}</b><small>{[ch.c.species, ch.c.cls, ch.c.subclass].filter(Boolean).join(' · ') || 'Noch keine Angaben'} · Lv {ch.c.level}</small></span>
      {ch.id === root.activeId ? <Chip k="gold">Aktiv</Chip> : <Btn k="sm" onClick={() => { updRoot(r => { r.activeId = ch.id; }); toast((ch.c.name || 'Charakter') + ' aktiv.'); }}>Wechseln</Btn>}
      <IconBtn n="share" label="Charakter teilen" onClick={() => ex.share(ch)} />
      <IconBtn n="download" label="Charakter exportieren" onClick={() => ex.char(ch)} />
      <IconBtn n="copy" label="Duplizieren" onClick={() => { const n = clone(ch); n.id = uid('ch'); n.c.name += ' (Kopie)'; n.createdAt = Date.now(); add(n); }} />
      <IconBtn n="trash" label="Löschen" onClick={() => open('confirm', { title: (ch.c.name || 'Charakter') + ' löschen?', text: 'Alle Daten dieses Charakters inklusive Journal werden gelöscht. Exportiere ihn vorher, wenn du ihn behalten willst.', ok: 'Löschen', fn: () => updRoot(r => { delete r.chars[ch.id]; r.order = r.order.filter(x => x !== ch.id); if (r.activeId === ch.id) r.activeId = r.order[0] ?? null; }) })} />
    </li>)}</ul>
    <div className="row gap wrap">
      <Btn k="gold sm" icon="plus" onClick={() => add(createEmptyCharacter())}>Neuer leerer Charakter</Btn>
    </div>
  </div>;
}

function OvList() {
  const { S, D, upd } = useApp();
  const keys = [['pb', 'Proficiency Bonus', D.pb], ['ac', 'Armor Class', D.ac], ['init', 'Initiative', D.init], ['speed', 'Speed', D.speed], ['pp', 'Passive Perception', D.pp], ['hpMax', 'Max HP', D.hpMax],
    ['spellAtk', 'Spell Attack', D.spellAtk], ['spellDC', 'Spell Save DC', D.spellDC], ['breathDC', 'Breath Weapon DC', D.breathDC], ['breathUses', 'Breath Weapon Uses', { v: D.breath.max }], ['sneak', 'Sneak Attack Würfel (d6)', D.sneak],
    ...ABIL.map(([k, en]) => ['mod.' + k, en + ' Mod', D.mods[k]]), ...ABIL.map(([k, en]) => ['save.' + k, en + ' Save', D.saves[k]]), ...SKILLS.map(([k, en]) => ['skill.' + k, en, D.skills[k]])];
  return <ul className="ovl">{keys.map(([k, l, v]) => <li key={k} className={S.c.ov[k] != null ? 'on' : ''}>
    <span>{l}<small>berechnet: {v.ov ? v.calc ?? '—' : v.v ?? '—'}</small></span>
    <input type="number" aria-label={l + ' Override'} placeholder="auto" value={S.c.ov[k] ?? ''} onChange={e => { const x = e.target.value; upd(s => { if (x === '') delete s.c.ov[k]; else s.c.ov[k] = +x; }); }} />
  </li>)}</ul>;
}

export function StorageStatus() {
  const { store } = useApp();
  return <div className={'store ' + (store.error ? 'no' : store.persistent ? 'ok' : 'loc')}>
    <Icon n={store.error ? 'warn' : 'cloud'} s={18} />
    <div><b>{store.error ? 'Speicherfehler' : store.persistent ? 'Automatisch gespeichert (LocalStorage)' : 'Temporärer Speicher'}</b>
      <small>{store.error || (store.persistent ? 'Speichert nach jeder Änderung in diesem Browser. ' : 'LocalStorage ist hier nicht verfügbar. Daten gehen beim Schließen verloren – bitte Backup exportieren. ')}
        Letzte erfolgreiche Speicherung: {fmtTime(store.lastSaved)}</small></div>
  </div>;
}

export function ImportSheet({ onClose }) {
  return <Sheet title="Charakter / Backup importieren" onClose={onClose} wide>
    <div className="form"><CharacterImport onImported={onClose} /></div>
  </Sheet>;
}

function CharacterImport({ onImported }) {
  const { root, S, setRoot, open, toast } = useApp();
  const [txt, setTxt] = useState('');
  const [chk, setChk] = useState(null);
  const [mode, setMode] = useState('merge');
  const hasCharacters = root.order.length > 0;
  const check = raw => {
    try { const r = parseImport(JSON.parse(raw)); setChk(r); } catch (e) { setChk({ errors: ['Kein gültiges JSON: ' + e.message], chars: [] }); }
  };
  const conflicts = chk?.chars?.filter(c => root.chars[c.id]) || [];
  const applyImport = () => {
    if (chk.kind === 'backup' && (!hasCharacters || mode === 'overwrite')) { setRoot(chk.root); return 'Komplettes Backup wiederhergestellt.'; }
    const next = clone(root);
    if (chk.kind === 'items') { const r = applyItemsPatch(next, chk); setRoot(next); return `${r.name}: ${r.added} Einträge hinzugefügt${r.updated ? ', ' + r.updated + ' aktualisiert' : ''}${r.skipped ? ', ' + r.skipped + ' schon vorhanden' : ''}.`; }
    let added = 0, replaced = 0, skipped = 0;
    for (const c of chk.chars) {
      const exists = !!next.chars[c.id];
      if (!exists) { next.chars[c.id] = c; next.order.push(c.id); added++; continue; }
      if (mode === 'keep') { skipped++; continue; }
      if (mode === 'overwrite') { next.chars[c.id] = c; replaced++; continue; }
      const n = clone(c); n.id = uid('ch'); n.c.name += ' (Import)'; next.chars[n.id] = n; next.order.push(n.id); added++;
    }
    if (chk.chars.length === 1 && added) next.activeId = next.order[next.order.length - 1];
    setRoot(next);
    return `${added} hinzugefügt, ${replaced} überschrieben, ${skipped} behalten.`;
  };
  const doImport = () => {
    const lossy = hasCharacters && mode === 'overwrite' && (chk.kind === 'backup' || conflicts.length);
    const go = () => { const msg = applyImport(); setChk(null); setTxt(''); toast('Import: ' + msg); onImported?.(); };
    if (lossy) open('confirm', { title: 'Bestehende Daten überschreiben?', text: chk.kind === 'backup' ? 'Alle aktuellen Charaktere werden durch das Backup ersetzt.' : `${conflicts.map(c => c.c.name).join(', ')} wird durch die importierte Version ersetzt.`, ok: 'Überschreiben', fn: go });
    else go();
  };
  return <>
    <Field label="Backup oder Charakter einfügen (Copy/Paste)"><textarea id="bk-paste" rows={4} value={txt} onChange={e => { setTxt(e.target.value); setChk(null); }} placeholder='{"app":"bauz-and-dragons", …}' /></Field>
    <div className="row gap wrap">
      <Btn k="sm" onClick={() => check(txt)} disabled={!txt}>Prüfen</Btn>
      <label className="btn sm file"><Icon n="upload" s={17} />Datei wählen<input type="file" accept="application/json,.json" onChange={e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { setTxt(t); check(t); }); e.target.value = ''; }} /></label>
    </div>
    {chk && (chk.errors.length ? <div className="hint warn"><Icon n="warn" s={14} />Ungültig: {chk.errors.join(' · ')}</div> : chk.kind === 'items' && !S ? <p className="hint warn"><Icon n="warn" s={14} />Erstelle oder importiere zuerst einen Charakter, um das Inventar-Update zu übernehmen.</p> : chk.kind === 'items' ? <div className="impbox">
      <p className="hint ok"><Icon n="check" s={14} />Inventar-Update für {chk.target || S.c.name || 'Unbenannt'}: {chk.items.length} Items{chk.feats?.length ? `, Feats: ${chk.feats.map(f => f.name).join(', ')}` : ''}{chk.langs?.length ? `, Languages: ${chk.langs.join(', ')}` : ''}{chk.update.length ? `, ${chk.update.length} Änderung(en)` : ''}. Andere Daten (HP, Journal, Spells) bleiben unverändert.</p>
      <ul className="mini">{chk.items.map(i => <li key={i.id}>{i.qty > 1 ? i.qty + '× ' : ''}{i.name}{i.equipped ? ' (Equipped)' : ''}</li>)}</ul>
      <div className="row"><div className="sp" /><Btn k="gold" icon="check" onClick={doImport}>Übernehmen</Btn></div>
    </div> : <div className="impbox">
      <p className="hint ok"><Icon n="check" s={14} />{chk.chars.length ? <>Gültige{chk.kind === 'backup' ? 's Backup' : 'r Charakter'}: {chk.chars.map(c => (c.c.name || 'Unbenannt') + ' (Lv ' + c.c.level + ')').join(', ')}{conflicts.length ? ` · ${conflicts.length} schon vorhanden` : ''}</> : 'Gültiges Backup ohne Charaktere.'}</p>
      {hasCharacters && <>
        <Seg k="sm" value={mode} onChange={setMode} opts={[['keep', 'Behalten'], ['merge', 'Zusammenführen'], ['overwrite', 'Überschreiben']]} />
        <p className="sm muted">{mode === 'keep' ? 'Nur neue Charaktere werden hinzugefügt.' : mode === 'merge' ? 'Neue Charaktere und Kopien bereits vorhandener Charaktere werden hinzugefügt.' : chk.kind === 'backup' ? 'Ersetzt alle aktuellen Daten durch das Backup.' : 'Gleicher Charakter wird ersetzt, sonst hinzugefügt.'}</p>
      </>}
      <div className="row"><div className="sp" /><Btn k={mode === 'overwrite' ? 'red' : 'gold'} icon="check" onClick={doImport}>Importieren</Btn></div>
    </div>)}
  </>;
}

function Backup() {
  const { root, S, setRoot, open, toast } = useApp();
  const ex = useExport();
  const [show, setShow] = useState(false);
  const [reset, setReset] = useState('');
  const name = S.c.name || 'Unbenannt';
  return <div className="form">
    <StorageStatus />
    <h4>Export</h4>
    <div className="row gap wrap">
      <Btn k="gold sm" icon="download" onClick={ex.all}>Komplettes Backup ({root.order.length} Charakter{root.order.length > 1 ? 'e' : ''})</Btn>
      <Btn k="sm" icon="download" onClick={() => ex.char()}>Nur {name}</Btn>
      <Btn k="sm em" icon="share" onClick={() => ex.share()}>{name} teilen</Btn>
      <Btn k="sm ghost" icon="copy" onClick={async () => { try { await copyText(exportBackup(root)); toast('Backup kopiert.'); } catch { setShow(true); toast('Kopieren blockiert – Text unten manuell kopieren.'); } }}>Backup kopieren</Btn>
      <button type="button" className="linkbtn" onClick={() => setShow(x => !x)}>{show ? 'Backup-Text ausblenden' : 'Backup anzeigen'}</button>
    </div>
    {show && <textarea readOnly rows={5} value={exportBackup(root)} onFocus={e => e.target.select()} aria-label="Backup-Text" />}
    <h4>Import</h4>
    <CharacterImport />
    <h4>Zurücksetzen</h4>
    <p className="sm muted">Löscht alle Charaktere und öffnet die Willkommensseite. Tippe RESET zur Bestätigung.</p>
    <div className="row gap"><input aria-label="RESET eintippen" value={reset} onChange={e => setReset(e.target.value)} placeholder="RESET" className="w120" />
      <Btn k="red sm" disabled={reset !== 'RESET'} onClick={() => open('confirm', { title: 'Wirklich alles zurücksetzen?', text: 'Alle Charaktere, Homebrew-Inhalte und Journale werden gelöscht. Exportiere vorher ein Backup.', ok: 'Zurücksetzen', fn: () => { setRoot(newRoot()); toast('Zurückgesetzt.'); } })}>Reset</Btn></div>
  </div>;
}
