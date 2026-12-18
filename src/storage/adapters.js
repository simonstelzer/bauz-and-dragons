// Austauschbare Speicher-Adapter. Jeder Adapter: { kind, persistent, read(), write(obj), remove(), readKey?(k) }
export function isLocalStorageAvailable() {
  try { const k = '__bad_probe__'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch { return false; }
}
export function localStorageAdapter(key) {
  return {
    kind: 'localStorage', persistent: true,
    read() { const r = localStorage.getItem(key); return r == null ? null : JSON.parse(r); },
    readRaw() { return localStorage.getItem(key); },
    write(obj) { localStorage.setItem(key, JSON.stringify(obj)); },
    remove() { localStorage.removeItem(key); },
    readKey(k) { try { return localStorage.getItem(k); } catch { return null; } },
    writeKey(k, v) { try { localStorage.setItem(k, v); } catch { } },
  };
}
/** Temporärer Speicher (nur bis zum Schließen der Seite). */
export function memoryAdapter() {
  let v = null;
  return { kind: 'memory', persistent: false, read: () => (v ? JSON.parse(v) : null), readRaw: () => v, write(o) { v = JSON.stringify(o); }, remove() { v = null; } };
}
// Platz für spätere Adapter, z. B. indexedDbAdapter(dbName) mit gleicher Schnittstelle.
