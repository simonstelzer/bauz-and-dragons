# Bauz & Dragons – Character Companion

Charakterbogen und Combat-Spickzettel für D&D 2024 (SRD 5.2.1). React + Vite, läuft komplett im Browser. Es gibt kein Backend, keinen Login und keine Kosten. Alle Daten liegen im LocalStorage des Browsers.

## Auf dem Windows-PC starten

1. **Node.js installieren**: https://nodejs.org → Version „LTS“ herunterladen und installieren (Standardoptionen reichen).
2. **ZIP entpacken**, z. B. nach `C:\Projekte\bauz-and-dragons`.
3. Im entpackten Ordner in die Adressleiste des Explorers `cmd` tippen und Enter drücken. Es öffnet sich eine Eingabeaufforderung im richtigen Ordner.
4. Einmalig die Abhängigkeiten installieren:
   ```
   npm install
   ```
5. App starten:
   ```
   npm run dev
   ```
6. Im Browser **http://localhost:5173** öffnen. Beenden mit `Strg + C` in der Eingabeaufforderung.

Änderungen am Code (`src/…`) erscheinen sofort im Browser.

## Deine Charaktere übernehmen
Der LocalStorage gehört immer zu einer Adresse. Die App auf `localhost` sieht deshalb **nicht** die Daten aus dem Claude-Artefakt. So ziehst du um:
1. In der alten App: Settings → Speicher & Backup → **Komplettes Backup** herunterladen.
2. In der neuen App: **Charakter / Backup importieren** → **Datei wählen** → **Importieren**. Wenn schon ein Charakter vorhanden ist, findest du den Import unter **Settings → Speicher & Backup**.

Dasselbe gilt für jedes neue Gerät und jede neue Adresse (z. B. nach dem Hosting).

## Fertige Version bauen
| Befehl | Ergebnis |
|---|---|
| `npm run build` | Ordner `dist/` mit der fertigen PWA zum Hochladen |
| `npm run preview` | testet den Build lokal unter http://localhost:4173 |
| `npm run build:single` | `dist-single/index.html`: die komplette App als **eine** Datei, auch per Doppelklick ohne Server nutzbar |

## Kostenlos online stellen (für Handy & Gruppe)
**Vercel** (am einfachsten):
1. Projekt auf GitHub hochladen (ohne `node_modules` und `dist`; `.gitignore` ist schon da).
2. Auf https://vercel.com mit GitHub anmelden → „Add New Project“ → Repository wählen.
3. Vercel erkennt Vite automatisch (Build: `npm run build`, Output: `dist`) → Deploy.

**Netlify** oder **GitHub Pages** funktionieren ebenfalls. Alternativ kannst du den `dist/`-Ordner bei Netlify per Drag & Drop hochladen.

## Als App installieren (PWA)
Nach dem Hosting (HTTPS nötig) bzw. lokal über `npm run preview`:
- **Android/Chrome**: Menü → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“
- **iPhone/Safari**: Teilen → „Zum Home-Bildschirm“
- **Windows/Chrome/Edge**: Installieren-Symbol in der Adressleiste

Die App funktioniert danach auch offline. Icons liegen in `public/icons/`, Manifest und Service Worker in `public/`.

## Projektaufbau
```
src/
  rules/       Regeldaten (Klassen, Subklassen, Species, Feats, Spells, Waffen)
  domain/      Berechnungen (derive.js), Würfel, Datenformat & Migration
  storage/     storageService + Adapter (LocalStorage, Memory-Fallback)
  views/       Tabs: Overview, Combat, Spells, Features, Inventory, Journal
  sheets/      Dialoge (Attack, Rest, Level-up, Settings …)
  components/  UI-Bausteine
  platform/    Datei-Export, Teilen, optionale Claude-Integration
public/        PWA: Manifest, Service Worker, Icons
beispiele/     Kaerin als Import-Datei, Bauzareth-Avatar
```

## Weiterentwickeln (auch mit Codex o. Ä.)
- **AGENTS.md** enthält die festen Projektregeln. Coding-Agents lesen sie automatisch.
- **REGELN-ERWEITERN.md** erklärt, wie neue Klassen, Subklassen, Species, Feats, Spells und Waffen ergänzt werden.

## Datenformat
LocalStorage-Key `bauz-and-dragons`, Schema v2: `{ app, schema, activeId, order, chars: { id: character } }`. Ältere Daten (`bauz-companion-v1`) werden automatisch migriert. Backups und Charakter-Exporte sind JSON mit `app`, `type` und `schema`.

## Rechtliches
Regeltexte sind eigene Kurzfassungen. Grundlage ist das System Reference Document 5.2.1 von Wizards of the Coast LLC, lizenziert unter CC-BY-4.0 (https://creativecommons.org/licenses/by/4.0/). Einzelne als „PHB 2024“ markierte Inhalte gehen über das SRD hinaus und sind nur zur privaten Nutzung gedacht. Dungeons & Dragons ist eine Marke von Wizards of the Coast. Dies ist ein inoffizielles Fan-Projekt.
