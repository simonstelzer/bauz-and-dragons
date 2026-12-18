import { HpSheet, AttackSheet, BreathSheet, CastSheet, AddSpellSheet, SpellEditSheet } from './CombatSheets.jsx';
import { DiceSheet } from './DiceSheet.jsx';
import { ItemEditSheet, ItemTemplatesSheet } from './ItemSheets.jsx';
import { HomebrewSheet } from './HomebrewSheet.jsx';
import { OverrideSheet, AbilitiesSheet, SkillsSheet, DefensesSheet, ProfsSheet, FlavorSheet, MoneySheet, PortraitSheet, JournalEditSheet, ConfirmSheet } from './CharacterSheets.jsx';
import { ShortRestSheet, LongRestSheet, LevelUpSheet } from './RestSheets.jsx';
import { ImportSheet, SettingsSheet } from './SettingsSheet.jsx';
import { FeatLibSheet } from './FeatLibSheet.jsx';

export const SHEETS = {
  hp: HpSheet, dice: DiceSheet, attack: AttackSheet, breath: BreathSheet, cast: CastSheet, addSpell: AddSpellSheet, spellEdit: SpellEditSheet,
  itemEdit: ItemEditSheet, itemTemplates: ItemTemplatesSheet, homebrew: HomebrewSheet, override: OverrideSheet, abilities: AbilitiesSheet, skills: SkillsSheet,
  defenses: DefensesSheet, profs: ProfsSheet, flavor: FlavorSheet, money: MoneySheet, portrait: PortraitSheet, journalEdit: JournalEditSheet, confirm: ConfirmSheet,
  shortRest: ShortRestSheet, longRest: LongRestSheet, levelUp: LevelUpSheet, settings: SettingsSheet, import: ImportSheet, featLib: FeatLibSheet,
};
