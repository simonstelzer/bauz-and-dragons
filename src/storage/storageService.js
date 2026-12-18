// Zentraler Storage Service. Die App spricht nur mit diesem Service, nie direkt mit localStorage.
import { APP_ID, migrateRoot } from '../domain/schema.js';
import { isLocalStorageAvailable, localStorageAdapter, memoryAdapter } from './adapters.js';

export const STORAGE_KEY = APP_ID;                      // 'bauz-and-dragons'
const LEGACY_KEYS = ['bauz-companion-v1'];              // erste Artefakt-Version
const LEGACY_PORTRAIT = 'bauz-companion-portrait';

export function createStorageService({ key = STORAGE_KEY, adapter } = {}) {
  const a = adapter || (isLocalStorageAvailable() ? localStorageAdapter(key) : memoryAdapter());
  return {
    kind: a.kind,
    persistent: a.persistent,
    /** Lädt und migriert gespeicherte Daten. Gibt {data, error, migratedFrom} zurück. */
    load() {
      let raw = null;
      try { raw = a.read(); } catch (e) {
        // Beschädigte Daten nicht überschreiben: Sicherungskopie anlegen
        try { a.writeKey?.(key + '-corrupt-' + Date.now(), a.readRaw()); } catch { }
        return { data: null, error: 'Gespeicherte Daten konnten nicht gelesen werden (Kopie gesichert): ' + e.message };
      }
      let migratedFrom = null;
      if (!raw && a.readKey) {
        for (const k of LEGACY_KEYS) {
          const r = a.readKey(k);
          if (r) { try { raw = JSON.parse(r); migratedFrom = k; const p = a.readKey(LEGACY_PORTRAIT); if (p && raw.c && !raw.portrait) raw.portrait = p; } catch { } break; }
        }
      }
      if (!raw) return { data: null, error: null };
      try { return { data: migrateRoot(raw), error: null, migratedFrom }; } catch (e) { return { data: null, error: 'Migration fehlgeschlagen: ' + e.message }; }
    },
    /** Speichert synchron. Gibt {ok, at} oder {ok:false, error} zurück. */
    save(root) {
      try { a.write({ ...root, savedAt: Date.now() }); return { ok: true, at: Date.now() }; }
      catch (e) {
        const quota = e && (e.name === 'QuotaExceededError' || e.code === 22 || /quota/i.test(e.message));
        return { ok: false, error: quota ? 'Speicher voll. Bitte Backup exportieren und Portraits oder alte Journal-Einträge verkleinern.' : 'Speichern fehlgeschlagen: ' + (e?.message || e) };
      }
    },
    clear() { try { a.remove(); return true; } catch { return false; } },
  };
}
