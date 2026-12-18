// Regeldaten D&D 2024 (5.5e). Kurze eigene Zusammenfassungen, keine Regelbuch-Kopien.
export const SCHEMA = 1;

export const ABIL = [
  ['str', 'Strength', 'STR'], ['dex', 'Dexterity', 'DEX'], ['con', 'Constitution', 'CON'],
  ['int', 'Intelligence', 'INT'], ['wis', 'Wisdom', 'WIS'], ['cha', 'Charisma', 'CHA'],
];
export const ABN = Object.fromEntries(ABIL.map(a => [a[0], a[2]]));

export const SKILLS = [
  ['acrobatics', 'Acrobatics', 'dex', 'Akrobatik'], ['animal', 'Animal Handling', 'wis', 'Mit Tieren umgehen'],
  ['arcana', 'Arcana', 'int', 'Arkane Kunde'], ['athletics', 'Athletics', 'str', 'Athletik'],
  ['deception', 'Deception', 'cha', 'Täuschen'], ['history', 'History', 'int', 'Geschichte'],
  ['insight', 'Insight', 'wis', 'Motiv erkennen'], ['intimidation', 'Intimidation', 'cha', 'Einschüchtern'],
  ['investigation', 'Investigation', 'int', 'Nachforschungen'], ['medicine', 'Medicine', 'wis', 'Heilkunde'],
  ['nature', 'Nature', 'int', 'Naturkunde'], ['perception', 'Perception', 'wis', 'Wahrnehmung'],
  ['performance', 'Performance', 'cha', 'Auftreten'], ['persuasion', 'Persuasion', 'cha', 'Überzeugen'],
  ['religion', 'Religion', 'int', 'Religion'], ['sleight', 'Sleight of Hand', 'dex', 'Fingerfertigkeit'],
  ['stealth', 'Stealth', 'dex', 'Heimlichkeit'], ['survival', 'Survival', 'wis', 'Überlebenskunst'],
];

export const CONDITIONS = ['Blinded', 'Charmed', 'Deafened', 'Frightened', 'Grappled', 'Incapacitated', 'Invisible',
  'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious'];
export const COND_DE = {
  Blinded: 'Sieht nichts; eigene Attacks mit Disadvantage, Attacks gegen dich mit Advantage.',
  Charmed: 'Kann den Bezauberer nicht angreifen; er hat Advantage bei sozialen Checks gegen dich.',
  Deafened: 'Hört nichts; Checks, die Gehör brauchen, scheitern.',
  Frightened: 'Disadvantage auf Checks und Attacks, solange die Quelle sichtbar ist; kein freiwilliges Annähern.',
  Grappled: 'Speed 0; Disadvantage auf Attacks gegen andere Ziele als den Grappler.',
  Incapacitated: 'Keine Actions, Bonus Actions oder Reactions; Concentration endet.',
  Invisible: 'Advantage auf eigene Attacks, Attacks gegen dich mit Disadvantage; Initiative mit Advantage.',
  Paralyzed: 'Incapacitated, Speed 0, Str/Dex-Saves scheitern, Hit aus 5 ft sind Critical Hits.',
  Petrified: 'Versteinert; Incapacitated, Resistance gegen allen Damage.',
  Poisoned: 'Disadvantage auf Attack Rolls und Ability Checks.',
  Prone: 'Nur kriechen; Aufstehen kostet halbe Speed. Melee Attacks gegen dich mit Advantage.',
  Restrained: 'Speed 0; eigene Attacks mit Disadvantage, Dex-Saves mit Disadvantage.',
  Stunned: 'Incapacitated; Str/Dex-Saves scheitern, Attacks gegen dich mit Advantage.',
  Unconscious: 'Incapacitated, Prone, lässt Gegenstände fallen; Hit aus 5 ft sind Critical Hits.',
};
export const DMG_TYPES = ['Acid', 'Bludgeoning', 'Cold', 'Fire', 'Force', 'Lightning', 'Necrotic', 'Piercing', 'Poison', 'Psychic', 'Radiant', 'Slashing', 'Thunder'];
export const RECHARGE = { turn: 'Turn', short: 'Short Rest', long: 'Long Rest', dawn: 'Dawn', manual: 'Manuell', none: 'Unbegrenzt', unknown: 'Unbestätigt' };
export const ECON = { action: 'Action', bonus: 'Bonus Action', reaction: 'Reaction', movement: 'Movement', passive: 'Passive', free: 'Free / Object', none: '—' };
export const SCHOOLS = ['Abjuration', 'Conjuration', 'Divination', 'Enchantment', 'Evocation', 'Illusion', 'Necromancy', 'Transmutation'];
export const SPELL_SRC = { class: 'Arcane Trickster', species: 'Species', feat: 'Feat', item: 'Magic Item', homebrew: 'Homebrew' };

export const pbFor = l => 2 + Math.floor((Math.max(1, l) - 1) / 4);
export const sneakDice = l => Math.ceil(Math.max(1, l) / 2);
export const breathDice = l => (l >= 17 ? 4 : l >= 11 ? 3 : l >= 5 ? 2 : 1);

// Arcane Trickster (Third Caster) – Level: [Cantrips, Prepared, Slots 1..4]
export const AT_TABLE = {
  3: [3, 3, [2]], 4: [3, 4, [3]], 5: [3, 4, [3]], 6: [3, 4, [3]], 7: [3, 5, [4, 2]], 8: [3, 6, [4, 2]], 9: [3, 6, [4, 2]],
  10: [4, 7, [4, 3]], 11: [4, 8, [4, 3]], 12: [4, 8, [4, 3]], 13: [4, 9, [4, 3, 2]], 14: [4, 10, [4, 3, 2]], 15: [4, 10, [4, 3, 2]],
  16: [4, 11, [4, 3, 3]], 17: [4, 11, [4, 3, 3]], 18: [4, 11, [4, 3, 3]], 19: [4, 12, [4, 3, 3, 1]], 20: [4, 13, [4, 3, 3, 1]],
};
export const atRow = l => AT_TABLE[l] || null;
export const slotMax = (l, lvl) => { const r = atRow(l); return r ? (r[2][lvl - 1] || 0) : 0; };

// Rogue-Features nach Level (Kurzfassungen)
export const ROGUE = [
  { id: 'r-expertise', lvl: 1, name: 'Expertise', econ: 'passive', desc: 'Wähle 2 Skills mit Proficiency: doppelter Proficiency Bonus. Auf Level 6 zwei weitere.' },
  { id: 'r-sneak', lvl: 1, name: 'Sneak Attack', econ: 'passive', desc: 'Einmal pro Turn Extra Damage bei einem Hit mit einer Finesse- oder Ranged-Weapon, wenn du Advantage hast ODER ein nicht kampfunfähiger Verbündeter innerhalb 5 ft des Ziels steht und du keine Disadvantage hast.', req: 'Finesse/Ranged + (Advantage oder Verbündeter in 5 ft ohne Disadvantage)' },
  { id: 'r-cant', lvl: 1, name: "Thieves' Cant", econ: 'passive', desc: 'Geheime Gaunersprache mit Zeichen und Codes. Du lernst zusätzlich eine weitere Sprache.' },
  { id: 'r-mastery', lvl: 1, name: 'Weapon Mastery', econ: 'passive', desc: 'Nutze die Mastery-Eigenschaften von 2 Weapon Types, mit denen du proficient bist. Nach jedem Long Rest austauschbar.' },
  { id: 'r-cunning', lvl: 2, name: 'Cunning Action', econ: 'bonus', desc: 'Dash, Disengage oder Hide als Bonus Action.' },
  { id: 'r-steady', lvl: 3, name: 'Steady Aim', econ: 'bonus', desc: 'Advantage auf deinen nächsten Attack Roll in diesem Turn. Nur wenn du dich in diesem Turn noch nicht bewegt hast; danach Speed 0 bis Turnende.', req: 'Noch nicht bewegt in diesem Turn' },
  { id: 'r-sub', lvl: 3, name: 'Rogue Subclass', econ: 'passive', desc: 'Subclass gewählt: Arcane Trickster.' },
  { id: 'r-asi4', lvl: 4, name: 'Ability Score Improvement', econ: 'passive', desc: 'Feat Ability Score Improvement oder ein anderes Feat, für das du die Voraussetzungen erfüllst.' },
  { id: 'r-cstrike', lvl: 5, name: 'Cunning Strike', econ: 'passive', desc: 'Verzichte bei Sneak Attack auf Würfel für Effekte: Poison (1d6, Con-Save oder Poisoned), Trip (1d6, Dex-Save oder Prone), Withdraw (1d6, halbe Speed ohne Opportunity Attacks).' },
  { id: 'r-uncanny', lvl: 5, name: 'Uncanny Dodge', econ: 'reaction', desc: 'Wenn dich ein sichtbarer Angreifer trifft: halbiere den Damage dieses Attacks.' },
  { id: 'r-exp6', lvl: 6, name: 'Expertise (2 weitere)', econ: 'passive', desc: 'Zwei weitere Skills erhalten Expertise.' },
  { id: 'r-evasion', lvl: 7, name: 'Evasion', econ: 'passive', desc: 'Bei Dex-Saves für halben Damage: kein Damage bei Erfolg, halber bei Misserfolg (nicht wenn Incapacitated).' },
  { id: 'r-reliable', lvl: 7, name: 'Reliable Talent', econ: 'passive', desc: 'Bei Ability Checks mit Proficiency zählt eine 9 oder weniger auf dem d20 als 10.' },
  { id: 'r-asi8', lvl: 8, name: 'Ability Score Improvement', econ: 'passive', desc: 'ASI oder Feat.' },
  { id: 'r-asi10', lvl: 10, name: 'Ability Score Improvement', econ: 'passive', desc: 'ASI oder Feat.' },
  { id: 'r-icstrike', lvl: 11, name: 'Improved Cunning Strike', econ: 'passive', desc: 'Zwei Cunning-Strike-Effekte pro Sneak Attack möglich.' },
  { id: 'r-asi12', lvl: 12, name: 'Ability Score Improvement', econ: 'passive', desc: 'ASI oder Feat.' },
  { id: 'r-devious', lvl: 14, name: 'Devious Strikes', econ: 'passive', desc: 'Neue Cunning-Strike-Optionen: Daze (2d6), Knock Out (6d6), Obscure (3d6).' },
  { id: 'r-slippery', lvl: 15, name: 'Slippery Mind', econ: 'passive', desc: 'Proficiency in Wisdom und Charisma Saving Throws.' },
  { id: 'r-asi16', lvl: 16, name: 'Ability Score Improvement', econ: 'passive', desc: 'ASI oder Feat.' },
  { id: 'r-elusive', lvl: 18, name: 'Elusive', econ: 'passive', desc: 'Attacks gegen dich haben keinen Advantage, solange du nicht Incapacitated bist.' },
  { id: 'r-boon', lvl: 19, name: 'Epic Boon', econ: 'passive', desc: 'Ein Epic-Boon-Feat oder ein anderes passendes Feat.' },
  { id: 'r-luck', lvl: 20, name: 'Stroke of Luck', econ: 'passive', desc: 'Verwandle einen fehlgeschlagenen d20-Test in eine 20. Einmal pro Short oder Long Rest.', uses: 1, recharge: 'short' },
];

export const AT_FEATS = [
  { id: 'at-spell', lvl: 3, name: 'Spellcasting (Arcane Trickster)', econ: 'passive', desc: 'Intelligence ist deine Spellcasting Ability. Wizard-Spells, Cantrips und vorbereitete Spells laut Arcane-Trickster-Tabelle. Spell Slots erholen sich beim Long Rest.' },
  { id: 'at-legerdemain', lvl: 3, name: 'Mage Hand Legerdemain', econ: 'bonus', desc: 'Mage Hand als Bonus Action wirken; die Hand kann Invisible sein. Steuerung als Bonus Action; über die Hand Sleight-of-Hand-Checks machen.' },
  { id: 'at-ambush', lvl: 9, name: 'Magical Ambush', econ: 'passive', desc: 'Wenn du Invisible bist und einen Spell auf eine Kreatur wirkst, hat sie Disadvantage auf Saves gegen diesen Spell in diesem Turn.' },
  { id: 'at-versatile', lvl: 13, name: 'Versatile Trickster', econ: 'passive', desc: 'Wenn du Trip (Cunning Strike) nutzt, kannst du den Effekt auch auf eine Kreatur innerhalb 5 ft deiner Mage Hand anwenden.' },
  { id: 'at-thief', lvl: 17, name: 'Spell Thief', econ: 'reaction', desc: 'Reaction auf einen Spell, der dich betrifft: Ziel macht einen Save gegen deine Spell Save DC; bei Misserfolg wird der Spell negiert und du kannst ihn 8 Stunden lang selbst wirken. Einmal pro Long Rest.', uses: 1, recharge: 'long' },
];

export const DRAGONBORN = [
  { id: 'd-ancestry', lvl: 1, name: 'Draconic Ancestry', econ: 'passive', desc: 'Deine Drachenabstammung bestimmt den Damage Type von Breath Weapon und Resistance.' },
  { id: 'd-breath', lvl: 1, name: 'Breath Weapon', econ: 'action', desc: 'Ersetzt einen Attack der Attack Action. 15-ft Cone oder 30-ft Line (5 ft breit). Dex-Save: voller Damage bei Misserfolg, halber bei Erfolg. Kein Spell, kein Spell Slot.' },
  { id: 'd-resist', lvl: 1, name: 'Damage Resistance', econ: 'passive', desc: 'Resistance gegen den Damage Type deiner Draconic Ancestry.' },
  { id: 'd-dark', lvl: 1, name: 'Darkvision', econ: 'passive', desc: 'Darkvision 60 ft.' },
  { id: 'd-flight', lvl: 5, name: 'Draconic Flight', econ: 'bonus', desc: 'Bonus Action: Spektrale Flügel für 10 Minuten, Fly Speed gleich deiner Speed. Einmal pro Long Rest.', uses: 1, recharge: 'long' },
];

export const STD_ACTIONS = [
  { name: 'Attack', econ: 'action', desc: 'Ein Attack mit Weapon oder unbewaffnet. Ein Breath Weapon kann einen Attack ersetzen.' },
  { name: 'Dash', econ: 'action', desc: 'Zusätzliche Movement in Höhe deiner Speed.' },
  { name: 'Disengage', econ: 'action', desc: 'Deine Movement provoziert in diesem Turn keine Opportunity Attacks.' },
  { name: 'Dodge', econ: 'action', desc: 'Attacks gegen dich mit Disadvantage, Dex-Saves mit Advantage bis zu deinem nächsten Turn.' },
  { name: 'Help', econ: 'action', desc: 'Einem Verbündeten Advantage auf einen Check geben oder einen Gegner in 5 ft ablenken.' },
  { name: 'Hide', econ: 'action', desc: 'Dex (Stealth) DC 15, wenn du verdeckt oder außer Sicht bist. Erfolg: Invisible.' },
  { name: 'Influence', econ: 'action', desc: 'Kreatur mit Charisma- oder Wisdom-Check beeinflussen.' },
  { name: 'Magic', econ: 'action', desc: 'Spell wirken, Magic Item benutzen oder magisches Feature nutzen.' },
  { name: 'Ready', econ: 'action', desc: 'Auslöser festlegen und eine Action oder Movement als Reaction vorbereiten.' },
  { name: 'Search', econ: 'action', desc: 'Wisdom-Check (Perception, Insight, Medicine, Survival), um etwas zu entdecken.' },
  { name: 'Study', econ: 'action', desc: 'Intelligence-Check (Investigation, Arcana, History usw.).' },
  { name: 'Utilize', econ: 'action', desc: 'Ein nicht-magisches Objekt benutzen.' },
  { name: 'Opportunity Attack', econ: 'reaction', desc: 'Melee Attack, wenn eine sichtbare Kreatur deine Reichweite verlässt.' },
  { name: 'Readied Action', econ: 'reaction', desc: 'Führt die mit Ready vorbereitete Aktion aus.' },
  { name: 'Move', econ: 'movement', desc: 'Movement bis zu deiner Speed, aufteilbar vor und nach Actions.' },
  { name: 'Stand Up (Prone)', econ: 'movement', desc: 'Kostet die Hälfte deiner Speed.' },
  { name: 'Climb / Swim / Crawl', econ: 'movement', desc: 'Jeder Fuß kostet 1 zusätzlichen Fuß (ohne passende Speed).' },
  { name: 'Jump', econ: 'movement', desc: 'Weitsprung: Strength Score in ft mit 10 ft Anlauf. Hochsprung: 3 + Str-Mod ft.' },
  { name: 'Draw / Stow Weapon', econ: 'free', desc: 'Bei jedem Attack der Attack Action eine Weapon ziehen oder wegstecken.' },
  { name: 'Object Interaction', econ: 'free', desc: 'Eine freie Interaktion pro Turn (Tür öffnen, Gegenstand aufheben).' },
  { name: 'Speak', econ: 'free', desc: 'Kurze Äußerungen und Gesten.' },
];

export const MASTERIES = {
  Cleave: 'Bei Melee Hit: zweiter Attack gegen Kreatur in 5 ft des Ziels (ohne Ability-Mod im Damage), einmal pro Turn.',
  Graze: 'Bei Fehlschlag: Damage in Höhe deines Ability-Mods.',
  Nick: 'Der Extra-Attack mit der Light-Weapon ist Teil der Attack Action statt Bonus Action.',
  Push: 'Bei Hit: Ziel (Large oder kleiner) 10 ft wegstoßen.',
  Sap: 'Bei Hit: Ziel hat Disadvantage auf seinen nächsten Attack Roll.',
  Slow: 'Bei Hit mit Damage: Speed des Ziels −10 ft bis zum Beginn deines nächsten Turns.',
  Topple: 'Bei Hit: Con-Save (DC 8 + Ability-Mod + PB) oder Prone.',
  Vex: 'Bei Hit mit Damage: Advantage auf deinen nächsten Attack gegen dieses Ziel.',
};

// SRD-5.2.1-Weapons (Auswahl), Werte 2024
export const WEAPONS = [
  ['Dagger', '1d4', 'Piercing', ['Finesse', 'Light', 'Thrown (20/60)'], 'Nick', 'simple', 1],
  ['Shortsword', '1d6', 'Piercing', ['Finesse', 'Light'], 'Vex', 'martial', 2],
  ['Rapier', '1d8', 'Piercing', ['Finesse'], 'Vex', 'martial', 2],
  ['Scimitar', '1d6', 'Slashing', ['Finesse', 'Light'], 'Nick', 'martial', 3],
  ['Whip', '1d4', 'Slashing', ['Finesse', 'Reach'], 'Slow', 'martial', 3],
  ['Shortbow', '1d6', 'Piercing', ['Ammunition (80/320)', 'Two-Handed'], 'Vex', 'simple', 2, true],
  ['Light Crossbow', '1d8', 'Piercing', ['Ammunition (80/320)', 'Loading', 'Two-Handed'], 'Slow', 'simple', 5, true],
  ['Hand Crossbow', '1d6', 'Piercing', ['Ammunition (30/120)', 'Light', 'Loading'], 'Vex', 'martial', 3, true],
  ['Dart', '1d4', 'Piercing', ['Finesse', 'Thrown (20/60)'], 'Vex', 'simple', 0.25],
  ['Sling', '1d4', 'Bludgeoning', ['Ammunition (30/120)'], 'Slow', 'simple', 0, true],
  ['Club', '1d4', 'Bludgeoning', ['Light'], 'Slow', 'simple', 2],
  ['Handaxe', '1d6', 'Slashing', ['Light', 'Thrown (20/60)'], 'Vex', 'simple', 2],
  ['Light Hammer', '1d4', 'Bludgeoning', ['Light', 'Thrown (20/60)'], 'Nick', 'simple', 2],
  ['Sickle', '1d4', 'Slashing', ['Light'], 'Nick', 'simple', 2],
  ['Quarterstaff', '1d6', 'Bludgeoning', ['Versatile (1d8)'], 'Topple', 'simple', 4],
  ['Mace', '1d6', 'Bludgeoning', [], 'Sap', 'simple', 4],
  ['Spear', '1d6', 'Piercing', ['Thrown (20/60)', 'Versatile (1d8)'], 'Sap', 'simple', 3],
  ['Flail', '1d8', 'Bludgeoning', [], 'Sap', 'martial', 2],
  ['Longsword', '1d8', 'Slashing', ['Versatile (1d10)'], 'Sap', 'martial', 3],
  ['Greataxe', '1d12', 'Slashing', ['Heavy', 'Two-Handed'], 'Cleave', 'martial', 7],
  ['Battleaxe', '1d8', 'Slashing', ['Versatile (1d10)'], 'Topple', 'martial', 4],
  ['Greatsword', '2d6', 'Slashing', ['Heavy', 'Two-Handed'], 'Graze', 'martial', 6],
  ['Longbow', '1d8', 'Piercing', ['Ammunition (150/600)', 'Heavy', 'Two-Handed'], 'Slow', 'martial', 2, true],
];
export const ARMORS = [
  ['Padded Armor', 11, 'light', 8, true], ['Leather Armor', 11, 'light', 10, false], ['Studded Leather Armor', 12, 'light', 13, false],
  ['Hide Armor', 12, 'medium', 12, false], ['Chain Shirt', 13, 'medium', 20, false], ['Scale Mail', 14, 'medium', 45, true], ['Breastplate', 14, 'medium', 20, false], ['Half Plate Armor', 15, 'medium', 40, true],
  ['Ring Mail', 14, 'heavy', 40, true], ['Chain Mail', 16, 'heavy', 55, true], ['Splint Armor', 17, 'heavy', 60, true], ['Plate Armor', 18, 'heavy', 65, true],
  ['Shield', 2, 'shield', 6, false],
];

// Spell-Bibliothek (eigene Kurzfassungen der 2024-Regeln; bitte bei Bedarf mit SRD 5.2.1 abgleichen)
// [name, level, school, time, range, comp, duration, conc, ritual, mode, dice, type, upcast, desc]
const SL = [
  ['Acid Splash', 0, 'Evocation', 'Action', '60 ft', 'V, S', 'Instantaneous', 0, 0, 'save:dex', '1d6', 'Acid', 'Cantrip-Skalierung: 2d6 (L5), 3d6 (L11), 4d6 (L17)', '5-ft-Sphere: Dex-Save oder Acid Damage.'],
  ['Blade Ward', 0, 'Abjuration', 'Action', 'Self', 'V, S', 'Concentration, 1 minute', 1, 0, 'none', '', '', '', 'Angreifer ziehen 1d4 von Attack Rolls gegen dich ab.'],
  ['Chill Touch', 0, 'Necromancy', 'Action', 'Touch', 'V, S', 'Instantaneous', 0, 0, 'attack', '1d10', 'Necrotic', 'Cantrip-Skalierung', 'Melee Spell Attack; Ziel kann bis Ende deines nächsten Turns keine HP zurückgewinnen.'],
  ['Dancing Lights', 0, 'Illusion', 'Action', '120 ft', 'V, S, M', 'Concentration, 1 minute', 1, 0, 'none', '', '', '', 'Bis zu vier schwebende Lichter (je 10 ft Dim Light), per Bonus Action bewegbar.'],
  ['Elementalism', 0, 'Transmutation', 'Action', '30 ft', 'V, S', 'Instantaneous', 0, 0, 'none', '', '', '', 'Kleine elementare Effekte: Wind, Funken, Wasserdunst, Erde formen.'],
  ['Fire Bolt', 0, 'Evocation', 'Action', '120 ft', 'V, S', 'Instantaneous', 0, 0, 'attack', '1d10', 'Fire', 'Cantrip-Skalierung', 'Ranged Spell Attack; entzündet nicht getragene brennbare Objekte.'],
  ['Light', 0, 'Evocation', 'Action', 'Touch', 'V, M', '1 hour', 0, 0, 'none', '', '', '', 'Objekt leuchtet 20 ft Bright Light + 20 ft Dim Light.'],
  ['Mage Hand', 0, 'Conjuration', 'Action', '30 ft', 'V, S', '1 minute', 0, 0, 'none', '', '', '', 'Spektrale Hand: Objekte bis 10 lb manipulieren, öffnen, holen, verstauen. Steuerung per Magic Action (Arcane Trickster: Bonus Action). Kann nicht angreifen oder Magic Items aktivieren.'],
  ['Mending', 0, 'Transmutation', '1 minute', 'Touch', 'V, S, M', 'Instantaneous', 0, 0, 'none', '', '', '', 'Repariert einen Bruch oder Riss bis 1 ft.'],
  ['Message', 0, 'Transmutation', 'Action', '120 ft', 'S, M', '1 round', 0, 0, 'none', '', '', '', 'Flüsternachricht an eine Kreatur, die flüsternd antworten kann.'],
  ['Minor Illusion', 0, 'Illusion', 'Action', '30 ft', 'S, M', '1 minute', 0, 0, 'none', '', '', '', 'Geräusch oder Bild (max. 5-ft-Würfel). Investigation gegen deine Spell Save DC durchschaut es.'],
  ['Poison Spray', 0, 'Necromancy', 'Action', '30 ft', 'V, S', 'Instantaneous', 0, 0, 'attack', '1d12', 'Poison', 'Cantrip-Skalierung', 'Ranged Spell Attack mit Giftnebel.'],
  ['Prestidigitation', 0, 'Transmutation', 'Action', '10 ft', 'V, S', 'Up to 1 hour', 0, 0, 'none', '', '', '', 'Kleine magische Tricks: säubern, wärmen, Funken, Geruch, kleine Markierung.'],
  ['Ray of Frost', 0, 'Evocation', 'Action', '60 ft', 'V, S', 'Instantaneous', 0, 0, 'attack', '1d8', 'Cold', 'Cantrip-Skalierung', 'Ranged Spell Attack; Speed des Ziels −10 ft bis Beginn deines nächsten Turns.'],
  ['Shocking Grasp', 0, 'Evocation', 'Action', 'Touch', 'V, S', 'Instantaneous', 0, 0, 'attack', '1d8', 'Lightning', 'Cantrip-Skalierung', 'Melee Spell Attack; Ziel kann bis Beginn seines nächsten Turns keine Opportunity Attacks machen.'],
  ['Toll the Dead', 0, 'Necromancy', 'Action', '60 ft', 'V, S', 'Instantaneous', 0, 0, 'save:wis', '1d8', 'Necrotic', 'Cantrip-Skalierung; d12 statt d8, wenn Ziel verwundet ist', 'Wis-Save oder Necrotic Damage (1d12 wenn das Ziel nicht volle HP hat).'],
  ['True Strike', 0, 'Divination', 'Action', 'Self', 'S, M', 'Instantaneous', 0, 0, 'none', '', 'Radiant', 'Extra 1d6 Radiant ab L5, 2d6 ab L11, 3d6 ab L17', 'Ein Weapon Attack mit deiner Spellcasting Ability für Attack und Damage; Damage wahlweise Radiant.'],
  ['Alarm', 1, 'Abjuration', '1 minute', '30 ft', 'V, S, M', '8 hours', 0, 1, 'none', '', '', '', 'Warnt dich, wenn eine Kreatur ein Gebiet (20-ft-Würfel) betritt.'],
  ['Burning Hands', 1, 'Evocation', 'Action', 'Self (15-ft Cone)', 'V, S', 'Instantaneous', 0, 0, 'save:dex', '3d6', 'Fire', '+1d6 pro Slot-Level über 1', 'Dex-Save, halber Damage bei Erfolg.'],
  ['Charm Person', 1, 'Enchantment', 'Action', '30 ft', 'V, S', '1 hour', 0, 0, 'save:wis', '', '', '+1 Ziel pro Slot-Level über 1', 'Humanoid wird Charmed (Advantage auf den Save, wenn ihr kämpft).'],
  ['Chromatic Orb', 1, 'Evocation', 'Action', '90 ft', 'V, S, M', 'Instantaneous', 0, 0, 'attack', '3d8', 'Wählbar', '+1d8 pro Slot-Level über 1', 'Ranged Spell Attack, Damage Type wählbar (Acid, Cold, Fire, Lightning, Poison, Thunder).'],
  ['Color Spray', 1, 'Illusion', 'Action', 'Self (15-ft Cone)', 'V, S, M', 'Instantaneous', 0, 0, 'save:con', '', '', '', 'Con-Save oder Blinded bis Ende deines nächsten Turns.'],
  ['Comprehend Languages', 1, 'Divination', 'Action', 'Self', 'V, S, M', '1 hour', 0, 1, 'none', '', '', '', 'Du verstehst gesprochene und geschriebene Sprachen.'],
  ['Detect Magic', 1, 'Divination', 'Action', 'Self', 'V, S', 'Concentration, 10 minutes', 1, 1, 'none', '', '', '', 'Spürt Magie im Umkreis von 30 ft.'],
  ['Disguise Self', 1, 'Illusion', 'Action', 'Self', 'V, S', '1 hour', 0, 0, 'none', '', '', '', 'Illusion deines Aussehens.'],
  ['Expeditious Retreat', 1, 'Transmutation', 'Bonus Action', 'Self', 'V, S', 'Concentration, 10 minutes', 1, 0, 'none', '', '', '', 'Sofort Dash, danach Dash als Bonus Action.'],
  ['False Life', 1, 'Necromancy', 'Action', 'Self', 'V, S, M', 'Instantaneous', 0, 0, 'heal', '2d4+4', 'Temp HP', '+5 Temp HP pro Slot-Level über 1', 'Du erhältst Temporary Hit Points.'],
  ['Feather Fall', 1, 'Transmutation', 'Reaction', '60 ft', 'V, M', '1 minute', 0, 0, 'none', '', '', '+1 Ziel pro Slot-Level', 'Bis zu fünf fallende Kreaturen sinken langsam, kein Fall Damage.'],
  ['Find Familiar', 1, 'Conjuration', '1 hour', '10 ft', 'V, S, M', 'Instantaneous', 0, 1, 'none', '', '', '', 'Beschwört einen Vertrauten.'],
  ['Fog Cloud', 1, 'Conjuration', 'Action', '120 ft', 'V, S', 'Concentration, 1 hour', 1, 0, 'none', '', '', '+20 ft Radius pro Slot-Level', '20-ft-Sphere Heavily Obscured.'],
  ['Grease', 1, 'Conjuration', 'Action', '60 ft', 'V, S, M', '1 minute', 0, 0, 'save:dex', '', '', '', '10-ft-Quadrat Difficult Terrain; Dex-Save oder Prone.'],
  ['Ice Knife', 1, 'Conjuration', 'Action', '60 ft', 'S, M', 'Instantaneous', 0, 0, 'attack', '1d10', 'Piercing', '+1d6 Cold pro Slot-Level über 1', 'Ranged Spell Attack; danach 5-ft-Explosion: Dex-Save gegen 2d6 Cold.'],
  ['Identify', 1, 'Divination', '1 minute', 'Touch', 'V, S, M', 'Instantaneous', 0, 1, 'none', '', '', '', 'Erkennt Eigenschaften eines magischen Objekts.'],
  ['Jump', 1, 'Transmutation', 'Bonus Action', 'Touch', 'V, S, M', '1 minute', 0, 0, 'none', '', '', '+1 Ziel pro Slot-Level', 'Springe bis 30 ft für 10 ft Movement.'],
  ['Longstrider', 1, 'Transmutation', 'Action', 'Touch', 'V, S, M', '1 hour', 0, 0, 'none', '', '', '+1 Ziel pro Slot-Level', 'Speed +10 ft.'],
  ['Mage Armor', 1, 'Abjuration', 'Action', 'Touch', 'V, S, M', '8 hours', 0, 0, 'none', '', '', '', 'Ohne Armor: Base AC 13 + Dex.'],
  ['Magic Missile', 1, 'Evocation', 'Action', '120 ft', 'V, S', 'Instantaneous', 0, 0, 'auto', '3d4+3', 'Force', '+1 Dart pro Slot-Level über 1', 'Drei Darts, je 1d4+1 Force, treffen automatisch.'],
  ['Protection from Evil and Good', 1, 'Abjuration', 'Action', 'Touch', 'V, S, M', 'Concentration, 10 minutes', 1, 0, 'none', '', '', '', 'Schutz vor Aberrations, Celestials, Elementals, Fey, Fiends, Undead.'],
  ['Ray of Sickness', 1, 'Necromancy', 'Action', '60 ft', 'V, S', 'Instantaneous', 0, 0, 'attack', '2d8', 'Poison', '+1d8 pro Slot-Level über 1', 'Ranged Spell Attack; Ziel Poisoned bis Ende deines nächsten Turns.'],
  ['Shield', 1, 'Abjuration', 'Reaction', 'Self', 'V, S', '1 round', 0, 0, 'none', '', '', '', 'Wenn du getroffen wirst oder Ziel von Magic Missile bist: +5 AC bis Beginn deines nächsten Turns.'],
  ['Silent Image', 1, 'Illusion', 'Action', '60 ft', 'V, S, M', 'Concentration, 10 minutes', 1, 0, 'none', '', '', '', 'Visuelle Illusion bis 15-ft-Würfel.'],
  ['Sleep', 1, 'Enchantment', 'Action', '60 ft', 'V, S, M', 'Concentration, 1 minute', 1, 0, 'save:wis', '', '', '', '5-ft-Sphere: Wis-Save oder Incapacitated, danach erneuter Save oder Unconscious.'],
  ["Tasha's Hideous Laughter", 1, 'Enchantment', 'Action', '30 ft', 'V, S, M', 'Concentration, 1 minute', 1, 0, 'save:wis', '', '', '+1 Ziel pro Slot-Level', 'Wis-Save oder Prone und Incapacitated vor Lachen.'],
  ['Thunderwave', 1, 'Evocation', 'Action', 'Self (15-ft Cube)', 'V, S', 'Instantaneous', 0, 0, 'save:con', '2d8', 'Thunder', '+1d8 pro Slot-Level über 1', 'Con-Save, halber Damage bei Erfolg; bei Misserfolg 10 ft weggestoßen.'],
  ['Unseen Servant', 1, 'Conjuration', 'Action', '60 ft', 'V, S, M', '1 hour', 0, 1, 'none', '', '', '', 'Unsichtbarer Diener erledigt einfache Aufgaben.'],
  ['Witch Bolt', 1, 'Evocation', 'Action', '60 ft', 'V, S, M', 'Concentration, 1 minute', 1, 0, 'attack', '2d12', 'Lightning', '+1d12 pro Slot-Level über 1', 'Ranged Spell Attack; in späteren Turns 1d12 per Bonus Action.'],
  ['Healing Word', 1, 'Abjuration', 'Bonus Action', '60 ft', 'V', 'Instantaneous', 0, 0, 'heal', '2d4', '', '+2d4 pro Slot-Level über 1', 'Eine sichtbare Kreatur in Reichweite erhält 2d4 + Spellcasting-Modifier HP zurück.'],
];
export const SPELL_LIB = SL.map(r => ({
  name: r[0], level: r[1], school: r[2], time: r[3], range: r[4], comp: r[5], duration: r[6], conc: !!r[7], ritual: !!r[8],
  mode: r[9], dice: r[10], dtype: r[11], upcast: r[12], desc: r[13], wizard: r[0] !== 'Healing Word',
}));

// ---------- Barbarian (2024) ----------
export const rageUses = l => (l >= 17 ? 6 : l >= 12 ? 5 : l >= 6 ? 4 : l >= 3 ? 3 : 2);
export const rageDamage = l => (l >= 16 ? 4 : l >= 9 ? 3 : 2);
export const BARBARIAN = [
  { id: 'b-rage', lvl: 1, name: 'Rage', econ: 'bonus', uses: rageUses, recharge: 'long', shortOne: true, desc: L => `Bonus Action, ohne Heavy Armor. Während Rage: Resistance gegen Bludgeoning, Piercing und Slashing Damage · Rage Damage +${rageDamage(L)} auf Strength-basierte Attacks · Advantage auf Strength Checks und Strength Saving Throws · kein Spellcasting, keine Concentration. Hält bis Ende deines nächsten Turns und verlängert sich durch Attack, erzwungenen Save oder Bonus Action (max. 10 Minuten). ${rageUses(L)} Uses; Short Rest gibt 1 zurück, Long Rest alle.` },
  { id: 'b-unarmored', lvl: 1, name: 'Unarmored Defense', econ: 'passive', desc: 'Ohne Armor: AC = 10 + Dex + Con. Ein Shield ist erlaubt. Wird automatisch berechnet.' },
  { id: 'b-mastery', lvl: 1, name: 'Weapon Mastery', econ: 'passive', desc: 'Mastery-Eigenschaften von Simple- oder Martial-Melee-Weapons nutzen (2 auf Level 1–3, 3 ab Level 4, 4 ab Level 10). Nach jedem Long Rest austauschbar.' },
  { id: 'b-danger', lvl: 2, name: 'Danger Sense', econ: 'passive', desc: 'Advantage auf Dexterity Saving Throws, solange du nicht Incapacitated bist.' },
  { id: 'b-reckless', lvl: 2, name: 'Reckless Attack', econ: 'free', desc: 'Beim ersten Attack deines Turns: Advantage auf Strength-basierte Attack Rolls in diesem Turn. Attack Rolls gegen dich haben Advantage bis zu deinem nächsten Turn.' },
  { id: 'b-sub', lvl: 3, name: 'Barbarian Subclass', econ: 'passive', desc: 'Wähle einen Path: Berserker, Wild Heart, World Tree oder Zealot.' },
  { id: 'b-primal', lvl: 3, name: 'Primal Knowledge', econ: 'passive', desc: 'Ein zusätzlicher Skill aus der Barbarian-Liste. Während Rage kannst du für Acrobatics, Intimidation, Perception, Stealth und Survival Strength statt der normalen Ability nutzen.' },
  { id: 'b-asi4', lvl: 4, name: 'Ability Score Improvement', econ: 'passive', desc: 'ASI oder Feat.' },
  { id: 'b-extra', lvl: 5, name: 'Extra Attack', econ: 'passive', desc: 'Zwei Attacks statt einem, wenn du die Attack Action nutzt.' },
  { id: 'b-fast', lvl: 5, name: 'Fast Movement', econ: 'passive', desc: 'Speed +10 ft, solange du keine Heavy Armor trägst. Wird automatisch berechnet.' },
  { id: 'b-feral', lvl: 7, name: 'Feral Instinct', econ: 'passive', desc: 'Advantage auf Initiative Rolls.' },
  { id: 'b-pounce', lvl: 7, name: 'Instinctive Pounce', econ: 'passive', desc: 'Als Teil der Bonus Action für Rage bis zur halben Speed bewegen.' },
  { id: 'b-asi8', lvl: 8, name: 'Ability Score Improvement', econ: 'passive', desc: 'ASI oder Feat.' },
  { id: 'b-brutal', lvl: 9, name: 'Brutal Strike', econ: 'passive', desc: 'Bei Reckless Attack auf Advantage verzichten: Treffer macht +1d10 Damage und einen Effekt: Forceful Blow (15 ft wegstoßen) oder Hamstring Blow (Speed −15 ft).' },
  { id: 'b-asi12', lvl: 12, name: 'Ability Score Improvement', econ: 'passive', desc: 'ASI oder Feat.' },
  { id: 'b-relentless', lvl: 11, name: 'Relentless Rage', econ: 'passive', desc: 'Fällst du in Rage auf 0 HP: Con Save DC 10 (+5 pro weiterem Mal bis Rest). Erfolg: HP = 2 × Barbarian-Level.' },
  { id: 'b-ibrutal13', lvl: 13, name: 'Improved Brutal Strike', econ: 'passive', desc: 'Neue Effekte: Staggering Blow (Disadvantage auf nächsten Save, keine Opportunity Attacks) und Sundering Blow (+5 für den nächsten Attack eines anderen gegen das Ziel).' },
  { id: 'b-persistent', lvl: 15, name: 'Persistent Rage', econ: 'passive', desc: 'Beim Initiative Roll alle Rage-Uses zurückholen (einmal pro Long Rest). Rage hält 10 Minuten ohne Verlängerung.' },
  { id: 'b-asi16', lvl: 16, name: 'Ability Score Improvement', econ: 'passive', desc: 'ASI oder Feat.' },
  { id: 'b-ibrutal17', lvl: 17, name: 'Improved Brutal Strike', econ: 'passive', desc: 'Brutal Strike macht 2d10 Damage und kann zwei Effekte kombinieren.' },
  { id: 'b-might', lvl: 18, name: 'Indomitable Might', econ: 'passive', desc: 'Ist dein Strength Check oder Save niedriger als dein Strength Score, nimm den Score.' },
  { id: 'b-boon', lvl: 19, name: 'Epic Boon', econ: 'passive', desc: 'Ein Epic-Boon-Feat oder ein anderes passendes Feat.' },
  { id: 'b-champion', lvl: 20, name: 'Primal Champion', econ: 'passive', desc: 'Strength und Constitution +4 (Maximum 25).' },
];
export const WILD_HEART = [
  { id: 'wh-speaker', lvl: 3, name: 'Animal Speaker', econ: 'passive', desc: 'Beast Sense und Speak with Animals als Ritual wirken (Wisdom als Spellcasting Ability).' },
  { id: 'wh-rage', lvl: 3, name: 'Rage of the Wilds', econ: 'bonus', desc: 'Bei jeder Rage wählen: Bear – Resistance gegen alle Damage Types außer Force, Necrotic, Psychic und Radiant. Eagle – beim Aktivieren Dash und Disengage, während Rage beides als Bonus Action. Wolf – Verbündete haben Advantage auf Attack Rolls gegen Gegner innerhalb 5 ft von dir.' },
  { id: 'wh-aspect', lvl: 6, name: 'Aspect of the Wilds', econ: 'passive', desc: 'Wähle (nach Long Rest änderbar): Owl – Darkvision 60 ft (oder +60 ft). Panther – Climb Speed = Speed. Salmon – Swim Speed = Speed.' },
  { id: 'wh-nature', lvl: 10, name: 'Nature Speaker', econ: 'passive', desc: 'Commune with Nature als Ritual wirken.' },
  { id: 'wh-power', lvl: 14, name: 'Power of the Wilds', econ: 'passive', desc: 'Bei Rage wählen: Falcon – Fly Speed = Speed. Lion – Gegner in 5 ft haben Disadvantage auf Attacks gegen andere als dich. Ram – Melee Hit wirft Large oder kleiner Prone.' },
];
// ---------- Tiefling (2024) ----------
export const LEGACIES = {
  Abyssal: { res: 'Poison', l1: 'Poison Spray', l3: 'Ray of Sickness', l5: 'Hold Person' },
  Chthonic: { res: 'Necrotic', l1: 'Chill Touch', l3: 'False Life', l5: 'Ray of Enfeeblement' },
  Infernal: { res: 'Fire', l1: 'Fire Bolt', l3: 'Hellish Rebuke', l5: 'Darkness' },
};
export const TIEFLING = [
  { id: 't-dark', lvl: 1, name: 'Darkvision', econ: 'passive', desc: 'Darkvision 60 ft.' },
  { id: 't-legacy', lvl: 1, name: 'Fiendish Legacy', econ: 'passive', desc: (L, c) => { const g = LEGACIES[c.legacy]; return g ? `${c.legacy}: Resistance gegen ${g.res} Damage · Cantrip ${g.l1}${L >= 3 ? ' · Level 3: ' + g.l3 + ' (1× pro Long Rest ohne Slot)' : ''}${L >= 5 ? ' · Level 5: ' + g.l5 : ''}. Spells unter Spells → Species hinzufügen.` : 'Legacy noch nicht gewählt (Abyssal, Chthonic oder Infernal). In den Settings → Charakter eintragen.'; } },
  { id: 't-presence', lvl: 1, name: 'Otherworldly Presence', econ: 'passive', desc: 'Du kennst den Cantrip Thaumaturgy.' },
];
export const CLASS_FEATS = { rogue: ['Rogue', ROGUE], barbarian: ['Barbarian', BARBARIAN] };
export const SUBCLASS_FEATS = { 'arcane trickster': ['Arcane Trickster', AT_FEATS], 'wild heart': ['Path of the Wild Heart', WILD_HEART] };
// Welche Subklasse gehört zu welcher Klasse (Schlüssel wie in SUBCLASS_FEATS / CLASS_FEATS)
export const SUBCLASS_OF = { 'arcane trickster': 'rogue', 'wild heart': 'barbarian' };
export const SPECIES_FEATS = { dragonborn: ['Dragonborn', DRAGONBORN], tiefling: ['Tiefling', TIEFLING] };

// Feat-Bibliothek 2024 (eigene Kurzfassungen). src: 'SRD 5.2.1' oder 'PHB 2024'
// [name, kategorie, src, prereq, desc, extra]
export const FEAT_LIB = [
  ['Alert', 'Origin Feat', 'SRD 5.2.1', '', 'Initiative Proficiency: Proficiency Bonus zur Initiative (wird automatisch eingerechnet). Initiative Swap: Direkt nach dem Initiative-Wurf Initiative mit einem willigen Verbündeten tauschen (keiner von euch Incapacitated).'],
  ['Magic Initiate', 'Origin Feat', 'SRD 5.2.1', '', 'Wähle Cleric-, Druid- oder Wizard-Liste: 2 Cantrips und 1 Level-1-Spell. Den Level-1-Spell 1× pro Long Rest ohne Slot wirken (oder mit Slots). Spellcasting Ability: Int, Wis oder Cha (wählbar). Spells unter Spells → Feat hinzufügen. Mehrfach wählbar mit anderer Liste.'],
  ['Savage Attacker', 'Origin Feat', 'SRD 5.2.1', '', 'Einmal pro Turn bei einem Weapon Hit: Damage Dice zweimal würfeln und eines der Ergebnisse nehmen.'],
  ['Skilled', 'Origin Feat', 'SRD 5.2.1', '', 'Proficiency in drei Skills oder Tools deiner Wahl (beliebig kombiniert). Mehrfach wählbar. Skills unter Overview → Skills eintragen.'],
  ['Crafter', 'Origin Feat', 'PHB 2024', '', 'Proficiency mit drei Artisan\'s Tools. 20 % Rabatt auf nichtmagische Items. Fast Crafting: nach einem Long Rest ein einfaches Item herstellen, das bis zum nächsten Long Rest hält.'],
  ['Healer', 'Origin Feat', 'PHB 2024', '', 'Battle Medic: Utilize Action mit Healer\'s Kit – Kreatur gibt einen Hit Die aus und heilt Wurf + deinen Proficiency Bonus. Healing Rerolls: Bei Heilwürfen 1er neu würfeln.'],
  ['Lucky', 'Origin Feat', 'PHB 2024', '', 'Luck Points = Proficiency Bonus. Einen ausgeben: Advantage auf deinen D20 Test oder Disadvantage auf einen Attack Roll gegen dich. Alle zurück nach Long Rest.', { maxMode: 'pb', recharge: 'long', econ: 'free' }],
  ['Musician', 'Origin Feat', 'PHB 2024', '', 'Proficiency mit drei Musical Instruments. Nach Short oder Long Rest ein Lied spielen: so viele Verbündete wie dein Proficiency Bonus erhalten Heroic Inspiration.'],
  ['Tavern Brawler', 'Origin Feat', 'PHB 2024', '', 'Unarmed Strike: 1d4 + Str Damage, 1er beim Damage neu würfeln. Proficiency mit Improvised Weapons. Einmal pro Turn bei Unarmed-Treffer: Ziel 5 ft wegstoßen.'],
  ['Tough', 'Origin Feat', 'PHB 2024', '', 'Hit Point Maximum +2 pro Level (auch bei späteren Level-ups). HP-Maximum bitte entsprechend anpassen.'],
  ['Ability Score Improvement', 'General Feat', 'SRD 5.2.1', 'Level 4+', '+2 auf einen Ability Score oder +1 auf zwei (max. 20). Unter Overview → Abilities anpassen.'],
  ['Grappler', 'General Feat', 'SRD 5.2.1', 'Level 4+, Str oder Dex 13+', '+1 Str oder Dex. Punch and Grab: bei Unarmed-Treffer in der Attack Action einmal pro Turn Damage und Grapple. Advantage auf Attacks gegen von dir gegrapplte Kreaturen. Gegrapplte Kreaturen bis deiner Größe kosten keine Extra-Movement.'],
  ['Archery', 'Fighting Style Feat', 'SRD 5.2.1', 'Fighting Style Feature', '+2 auf Attack Rolls mit Ranged Weapons.'],
  ['Defense', 'Fighting Style Feat', 'SRD 5.2.1', 'Fighting Style Feature', '+1 AC, solange du Light, Medium oder Heavy Armor trägst.'],
  ['Great Weapon Fighting', 'Fighting Style Feat', 'SRD 5.2.1', 'Fighting Style Feature', 'Beim Damage mit zweihändig geführter Melee Weapon (Two-Handed oder Versatile): gewürfelte 1 und 2 zählen als 3.'],
  ['Two-Weapon Fighting', 'Fighting Style Feat', 'SRD 5.2.1', 'Fighting Style Feature', 'Ability-Modifier zum Damage des Extra-Attacks mit einer Light Weapon addieren.'],
];
