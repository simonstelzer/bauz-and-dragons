import { blankCharacter } from '../domain/schema.js';

export function createEmptyCharacter() {
  const character = blankCharacter();
  character.c.name = '';
  for (const ability of Object.values(character.c.abil)) ability.score = 10;
  return character;
}
