# Regeldaten erweitern

Alle Regeln liegen in **`src/rules/rules2024.js`**. Berechnungen (AC, Initiative, Resistances, Slots …) passieren in **`src/domain/derive.js`**. Die Views lesen nur, was `derive()` liefert – neue Inhalte brauchen also meist **keine** UI-Änderung.

## Herkunft der vorhandenen Daten
- Grundlage: **SRD 5.2.1** (D&D 2024, Creative Commons CC-BY-4.0, Wizards of the Coast) plus Regelwissen zu den 2024-Regeln.
- Einige Inhalte stammen nur aus dem **Player's Handbook 2024** (z. B. Arcane Trickster, Path of the Wild Heart, Feats wie Lucky). Das ist in `FEAT_LIB` per Quelle markiert.
- Alle Beschreibungen sind eigene deutsche Kurzfassungen. Bei Zweifel gilt das Buch.

## 1. Klasse hinzufügen (Beispiel: Fighter)
```js
export const FIGHTER = [
  { id: 'f-style', lvl: 1, name: 'Fighting Style', econ: 'passive', desc: 'Kurzfassung …' },
  { id: 'f-second', lvl: 1, name: 'Second Wind', econ: 'bonus', uses: l => (l >= 10 ? 4 : l >= 4 ? 3 : 2), recharge: 'long', shortOne: true, desc: L => `Heilt 1d10 + ${L} HP.` },
  // … bis Level 20
];
```
Dann in `CLASS_FEATS` eintragen: `fighter: ['Fighter', FIGHTER]`. Der Anzeigename (`'Fighter'`) erscheint automatisch im Class-Dropdown in den Settings.
Der Schlüssel (`fighter`) wird klein geschrieben gegen das Feld **Class** des Charakters geprüft (enthält-Vergleich).

### Felder eines Feature-Eintrags
| Feld | Bedeutung |
|---|---|
| `id` | eindeutig, mit Klassen-Präfix (`r-`, `b-`, `f-` …) |
| `lvl` | ab welchem Level aktiv. Höhere Level erscheinen unter „Kommende Features“ |
| `name` | englischer Regelname |
| `econ` | `action`, `bonus`, `reaction`, `free` oder `passive`. Alles außer passive erscheint automatisch im Combat-Tab |
| `desc` | Text **oder** Funktion `(L, c) => text` (L = Level, c = Charakter-Kern) |
| `uses` | Zahl **oder** Funktion `L => Zahl`. Erzeugt Pips unter Resources und im Combat |
| `recharge` | `short`, `long`, `dawn`, `turn`, `manual` |
| `shortOne` | `true` = Short Rest gibt 1 Use zurück (wie Rage) |
| `req` | optionaler Hinweistext zur Voraussetzung |

Level-Skalierungen als Helfer exportieren (wie `rageUses`, `sneakDice`).

## 2. Subklasse hinzufügen
Gleiches Format, z. B. `export const BATTLE_MASTER = [...]`, dann in `SUBCLASS_FEATS`: `'battle master': ['Battle Master', BATTLE_MASTER]`. Abgleich gegen das Feld **Subclass**. Zusätzlich in `SUBCLASS_OF` die Klasse zuordnen (`'battle master': 'fighter'`), damit das Subclass-Dropdown sie unter der richtigen Klasse anbietet.

## 3. Species hinzufügen
Gleiches Format, Eintrag in `SPECIES_FEATS`: `elf: ['Elf', ELF]`. Wahlmöglichkeiten (wie Tiefling Legacy) als Objekt exportieren und im `desc` per `c.<feld>` auslesen. Das Auswahlfeld kommt in `src/sheets/SettingsSheet.jsx` → `CharForm`.

## 4. Feats
In `FEAT_LIB`: `[name, kategorie, quelle, voraussetzung, beschreibung, extra]`. `extra` kann z. B. `{ maxMode: 'pb', recharge: 'long', econ: 'free' }` enthalten. Erscheint automatisch unter Features → + Feat.

## 5. Spells
In der Liste `SL`: `[name, level, school, time, range, components, duration, concentration(0/1), ritual(0/1), mode, dice, damageType, upcast, desc]`. `mode`: `attack`, `save:dex` (usw.), `heal` oder `none`.

## 6. Waffen & Rüstungen
- `WEAPONS`: `[name, dice, damageType, properties[], mastery, 'simple'|'martial', weight, ranged?]`
- `ARMORS`: `[name, baseAC, 'light'|'medium'|'heavy'|'shield', weight, stealthDisadvantage]`

## 7. Automatische Berechnungen
Was einen Wert ändert (AC, Speed, Initiative, Resistances, Spell Slots), gehört in `src/domain/derive.js`. Vorbilder:
- Unarmored Defense (Barbarian) → AC
- Fast Movement → Speed
- Alert → Initiative
- Tiefling Legacy → Resistance

Spellcasting einer neuen Klasse braucht eine eigene Slot-Tabelle wie `AT_TABLE`, außerdem eine Anpassung von `isAT`/`slots` in `derive.js`.

## 8. Prüfen
`npm run dev` starten. Charakter mit passender Class/Subclass/Species anlegen. Features → „Kommende Features“ zeigen, Combat-Tab und Short/Long Rest testen. Danach `npm run build` (PWA) bzw. `npm run build:single` (Einzel-HTML).
