import { Character, LocalInput } from './character';

/** Everything that must survive moving between maps (and, from F8, gets saved). */
export const state = {
  map: 'lantern_row',
  /** Map key of the place you chose on the map overlay (null = no route). */
  dest: null as string | null,
  player: new Character('p1', 'player', 'You', { skin: 1, hair: 0, hairColor: 0, top: 1, hat: 0 }, new LocalInput()),
};
