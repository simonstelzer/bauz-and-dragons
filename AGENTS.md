# Bauz & Dragons – Hinweise für Coding-Agents (Codex, Claude …)

Lies zuerst **REGELN-ERWEITERN.md** – dort steht, wie Regeldaten aufgebaut sind und wie man neue Klassen, Subklassen, Species, Feats, Spells und Waffen ergänzt.

## Verbindliche Projektregeln (vom Besitzer festgelegt)
- Kein Backend, keine externe Datenbank, kein Login, keine kostenpflichtigen Dienste, keine KI-APIs.
- Speicherung nur über den zentralen `storageService` (`src/storage/`), LocalStorage-Key `bauz-and-dragons`, Schema v2. Nie direkt `localStorage` im UI-Code benutzen.
- UI-Sprache: Deutsch, aber alle Game Terms auf Englisch (Damage, Attack, Bonus Action, Long Rest, Spell Slot, Proficiency …).
- Keine Werte erfinden: Unbekanntes bleibt leer bzw. wird als „unbestätigt“ markiert.
- Offiziell vor Homebrew: Regeln gehören als Daten in `src/rules/`, nicht als Homebrew-Einträge.
- UI schlank halten: Häufiges vorne, Seltenes eingeklappt.
- Regeltexte sind **eigene Kurzfassungen**, keine wörtlichen Kopien aus Büchern. Quelle kennzeichnen (SRD 5.2.1 oder PHB 2024).

## Bauen
- Entwicklung: `npm install`, dann `npm run dev` (Vite).
- Fertige PWA: `npm run build` → `dist/`. Einzelne HTML-Datei: `npm run build:single` → `dist-single/index.html`.
