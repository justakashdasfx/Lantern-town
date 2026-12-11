import { ACC, Character, LocalInput } from './character';

/** Everything that must survive moving between maps (and, from F8, gets saved). */
export const state = {
  map: 'lantern_row',
  /** Map key of the place you chose on the map overlay (null = no route). */
  dest: null as string | null,
  coins: 10,
  creatures: { found: 0, total: 2 },
  /** NPCs per outdoor map, created on first visit and kept so they don't reset when you enter a building. */
  npcs: {} as Record<string, Character[]>,
  player: new Character('p1', 'player', 'You', { skin: 1, hair: 0, hairColor: 1, top: 1, hat: 0, acc: ACC.SCARF }, new LocalInput()),
};
