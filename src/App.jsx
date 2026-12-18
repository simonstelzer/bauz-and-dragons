import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Ctx } from './context/AppContext.js';
import { Icon, IconBtn, Btn } from './components/ui.jsx';
import { RollLine } from './components/RollLine.jsx';
import { derive, rollParts, clone, newRoot } from './domain/index.js';
import { createEmptyCharacter } from './data/createEmptyCharacter.js';
import { createStorageService } from './storage/storageService.js';
import { hotData, registerHot } from './platform/claude.js';
import Overview from './views/Overview.jsx';
import Combat from './views/Combat.jsx';
import Spells from './views/Spells.jsx';
import Features from './views/Features.jsx';
import Inventory from './views/Inventory.jsx';
import Journal from './views/Journal.jsx';
import { SHEETS } from './sheets/index.js';

// Zentraler Storage Service (austauschbar: LocalStorage, Memory, später IndexedDB …)
export const storage = createStorageService();

const TABS = [['overview', 'Overview'], ['combat', 'Combat'], ['spells', 'Spells'], ['features', 'Features'], ['inventory', 'Inventory'], ['journal', 'Journal']];
const VIEWS = { overview: Overview, combat: Combat, spells: Spells, features: Features, inventory: Inventory, journal: Journal };

function boot() {
  const loaded = storage.load();
  let root = loaded.data;
  const hot = hotData();
  if (hot && hot.chars && (!root || (hot.savedAt || 0) >= (root.savedAt || 0))) { try { root = hot; } catch { } }
  return { root: root || newRoot(), error: loaded.error, migratedFrom: loaded.migratedFrom };
}

export default function App() {
  const init = useMemo(boot, []);
  const [root, setRootState] = useState(init.root);
  const [store, setStore] = useState({ kind: storage.kind, persistent: storage.persistent, lastSaved: init.root.savedAt || null, error: init.error || '' });
  const [tab, setTab] = useState(() => { const h = location.hash.slice(1); return VIEWS[h] ? h : (root.ui?.tab || 'overview'); });
  const [sheets, setSheets] = useState([]);
  const [last, setLast] = useState(null);
  const [toastMsg, setToast] = useState(init.migratedFrom ? 'Daten aus der ersten Version übernommen.' : '');
  const S = root.activeId == null ? null : root.chars[root.activeId];
  const D = useMemo(() => S ? derive(S) : null, [S]);
  const hasCharacter = !!S;
  const rootRef = useRef(root); rootRef.current = root;
  const dirty = useRef(false);

  // Zentrale Datenhaltung: alle Änderungen laufen über diese Funktionen
  const updRoot = useCallback(fn => { dirty.current = true; setRootState(r => { const n = clone(r); fn(n); n.savedAt = Date.now(); return n; }); }, []);
  const upd = useCallback(fn => {
    if (rootRef.current.activeId == null) return;
    dirty.current = true;
    setRootState(r => {
      if (r.activeId == null || !r.chars[r.activeId]) return r;
      const c = clone(r.chars[r.activeId]);
      fn(c);
      c.updatedAt = Date.now();
      return { ...r, chars: { ...r.chars, [r.activeId]: c }, savedAt: Date.now() };
    });
  }, []);
  const setRoot = useCallback(n => { dirty.current = true; setRootState({ ...n, savedAt: Date.now() }); }, []);
  const open = useCallback((type, props = {}) => {
    const sheet = { type, props, key: Math.random() };
    setSheets(st => [...st, sheet]);
  }, []);
  const toastT = useRef();
  const toast = useCallback(m => { setToast(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(''), 2800); }, []);
  const roll = useCallback((parts, opts = {}) => {
    const r = rollParts(parts, opts);
    if (r.error) { toast(r.error); return null; }
    setLast(r);
    upd(s => { s.rolls.unshift(r); s.rolls = s.rolls.slice(0, 60); });
    return r;
  }, [upd, toast]);

  // Automatisches Speichern nach jeder Änderung (kurz entprellt) + beim Verlassen der Seite
  const flush = useCallback(() => {
    if (!dirty.current) return;
    const res = storage.save(rootRef.current);
    if (res.ok) { dirty.current = false; setStore(s => ({ ...s, lastSaved: res.at, error: '' })); }
    else setStore(s => ({ ...s, error: res.error }));
  }, []);
  useEffect(() => { if (init.migratedFrom) dirty.current = true; }, [init.migratedFrom]);
  useEffect(() => { const t = setTimeout(flush, 250); return () => clearTimeout(t); }, [root, flush]);
  useEffect(() => {
    const h = () => flush();
    addEventListener('pagehide', h); document.addEventListener('visibilitychange', h);
    return () => { removeEventListener('pagehide', h); document.removeEventListener('visibilitychange', h); };
  }, [flush]);
  useEffect(() => { registerHot(() => rootRef.current); }, []);

  useEffect(() => { if (location.hash.slice(1) !== tab) history.replaceState(null, '', '#' + tab); window.scrollTo(0, 0); }, [tab]);
  useEffect(() => { const h = () => { const x = location.hash.slice(1); if (VIEWS[x]) setTab(x); }; addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);
  useEffect(() => {
    if (!hasCharacter) {
      setSheets(current => current.length ? current.filter(sh => sh.type === 'import') : current);
      setLast(null);
    }
  }, [hasCharacter]);

  const portrait = S?.portrait || '';
  const setPortrait = useCallback(v => upd(s => { s.portrait = v; }), [upd]);
  const ctx = { root, S, D, upd, updRoot, setRoot, open, roll, toast, store, portrait, setPortrait, setTab, last, setLast };
  const View = VIEWS[tab];
  const hp = S?.c.hp, hpMax = D?.hpMax.v;
  const t = store.lastSaved ? new Date(store.lastSaved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

  return <Ctx.Provider value={ctx}>
    <div className="app">
      {S && <header className="top">
        <button type="button" className="who" onClick={() => setTab('overview')}>
          <span className="av">{portrait ? <img src={portrait} alt="" /> : <Icon n="flame" s={18} />}</span>
          <span className="wn"><b>{S.c.name || 'Unbenannt'}</b><small>Lv {S.c.level}{S.c.subclass || S.c.cls ? ' · ' + (S.c.subclass || S.c.cls) : ''}</small></span>
        </button>
        <button type="button" className="hpmini" onClick={() => open('hp')} aria-label="Hit Points verwalten">
          <Icon n="heart" s={15} c="var(--red)" /><b>{hp.cur ?? '—'}</b><span>/{hpMax ?? '—'}</span>{hp.temp ? <em>+{hp.temp}</em> : null}
        </button>
        <button type="button" className={'savepill ' + (store.error ? 'no' : store.persistent ? 'ok' : 'loc')} onClick={() => open('settings', { tab: 'backup' })} title={store.error || (store.persistent ? 'Automatisch gespeichert' : 'Nur temporärer Speicher')} aria-label="Speicherstatus">
          <i /><span>{store.error ? 'Fehler' : t ? 'Gespeichert ' + t : '…'}</span>
        </button>
        <IconBtn n="dice" label="Dice Roller" onClick={() => open('dice')} />
        <IconBtn n="gear" label="Character Settings" onClick={() => open('settings')} />
      </header>}
      {!store.persistent && <div className="warnbar"><Icon n="warn" s={16} />Kein dauerhafter Speicher verfügbar (temporärer Modus).{S && <>Bitte regelmäßig ein Backup exportieren.<Btn k="sm ghost" onClick={() => open('settings', { tab: 'backup' })}>Backup</Btn></>}</div>}
      {store.error && <div className="warnbar"><Icon n="warn" s={16} />{store.error}</div>}
      <main className="main">{S ? <View /> : <section className="hero welcome">
        <h1>Willkommen bei Bauz &amp; Dragons</h1>
        <div className="row gap wrap">
          <Btn k="gold" icon="plus" onClick={() => { setRoot({ ...root, ...newRoot(createEmptyCharacter()) }); setTab('overview'); }}>Neuen Charakter erstellen</Btn>
          <Btn icon="upload" onClick={() => open('import')}>Charakter / Backup importieren</Btn>
        </div>
      </section>}</main>
      {S && last && <RollToast r={last} onClose={() => setLast(null)} onMore={() => open('dice')} />}
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
      {S && <nav className="nav" aria-label="Hauptnavigation">
        {TABS.map(([k, l]) => <button type="button" key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)} aria-current={tab === k ? 'page' : undefined}><Icon n={k} s={21} /><span>{l}</span></button>)}
      </nav>}
      {sheets.map(sh => {
        const C = SHEETS[sh.type];
        return C && (S || sh.type === 'import')
          ? <C key={sh.key} {...sh.props} onClose={() => setSheets(st => st.filter(x => x.key !== sh.key))} />
          : null;
      })}
    </div>
  </Ctx.Provider>;
}

function RollToast({ r, onClose, onMore }) {
  useEffect(() => { const t = setTimeout(onClose, 9000); return () => clearTimeout(t); }, [r]);
  return <div className="rtoast" role="status"><RollLine r={r} big /><div className="rt-a"><Btn k="ghost sm" onClick={onMore}>Verlauf</Btn><IconBtn n="x" label="Schließen" onClick={onClose} /></div></div>;
}

