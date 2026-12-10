import Phaser from 'phaser';

/**
 * ASSET-KEY INTERFACE for tiles.
 * Maps refer to tiles by position in this list (tile id = index + 1). Placeholder art is drawn in code.
 * To use your own art: export a 16-column PNG in exactly this order, save it as public/assets/tiles.png and
 * add { "images": { "tiles": "tiles.png" } } to public/assets/manifest.json. No code changes needed.
 */
export const TILE_NAMES = [
  'grass', 'grass_tuft', 'grass_flower', 'path', 'water', 'sand', 'tree_trunk', 'canopy_low',
  'canopy_top', 'roof_red', 'roof_blue', 'roof_pink', 'wall', 'wall_window', 'door', 'fountain',
  'lamp', 'floor_wood', 'floor_tile', 'wall_in_top', 'wall_in_base', 'rug', 'bed', 'shelf',
  'table', 'counter', 'mat', 'window_in', 'stool', 'plant', 'crate', 'blank',
] as const;
export type TileName = (typeof TILE_NAMES)[number];
export const TILESET_COLUMNS = 16;

type Rect = (col: string, x: number, y: number, w: number, h: number) => void;
const grass = (r: Rect) => r('#5a9c55', 0, 0, 16, 16);
const roof = (base: string): ((r: Rect) => void) => (r) => {
  r(base, 0, 0, 16, 16);
  r('rgba(0,0,0,.14)', 0, 4, 16, 4);
  r('rgba(0,0,0,.14)', 0, 12, 16, 4);
  r('rgba(255,255,255,.25)', 0, 0, 16, 1);
};
const wall = (r: Rect) => {
  r('#efe4cf', 0, 0, 16, 16);
  r('#e4d8bd', 0, 5, 16, 0.5);
  r('#e4d8bd', 0, 10, 16, 0.5);
  r('#d9ccb0', 0, 13, 16, 3);
};

const DRAW: Partial<Record<TileName, (r: Rect) => void>> = {
  grass,
  grass_tuft: (r) => { grass(r); r('#4c8a4a', 3, 4, 2, 1); r('#6fb866', 10, 8, 1, 2); r('#6fb866', 5, 11, 1, 2); },
  grass_flower: (r) => { grass(r); r('#fff', 6, 9, 1.2, 1.2); r('#ff8fb1', 7.2, 9, 1.2, 1.2); },
  path: (r) => {
    r('#d9c391', 0, 0, 16, 16);
    [[0, 0], [8, 0], [0, 8], [8, 8]].forEach(([x, y], i) => {
      r(i % 3 ? '#e0cd9c' : '#d2bd89', x + 0.5, y + 0.5, 7, 7);
      r('#efe0b4', x + 0.5, y + 0.5, 7, 1);
    });
  },
  water: (r) => { r('#2f6fc0', 0, 0, 16, 16); r('#3d7fd0', 0, 0, 16, 8); r('#6fa8ec', 3, 5, 6, 0.7); r('#6fa8ec', 8, 11, 5, 0.7); },
  sand: (r) => r('#cfc08a', 0, 0, 16, 16),
  tree_trunk: (r) => { grass(r); r('rgba(0,0,0,.2)', 3, 12, 10, 3); r('#5a3b22', 6, 0, 4, 16); r('#7a5230', 6, 0, 1, 16); },
  canopy_low: (r) => { r('#24593a', 0, 3, 16, 13); r('#2f7a3e', 2, 0, 12, 12); r('#3f9650', 4, 2, 5, 3); },
  canopy_top: (r) => { r('#2f7a3e', 3, 7, 10, 9); r('#3f9650', 5, 2, 6, 12); r('#6ac06f', 6, 4, 3, 1.5); },
  roof_red: roof('#c0504d'),
  roof_blue: roof('#4d6fc0'),
  roof_pink: roof('#d46aa8'),
  wall,
  wall_window: (r) => { wall(r); r('#7a5a3a', 3, 3, 10, 10); r('#9fd3ff', 4, 4, 8, 8); r('#e4f6ff', 4, 4, 8, 2); r('#7a5a3a', 7.5, 4, 1, 8); },
  door: (r) => { wall(r); r('#5a3d22', 2, 0, 12, 16); r('#7a4f2b', 3, 1, 10, 15); r('#ffd76a', 10, 9, 1.5, 1.5); },
  fountain: (r) => { r('#aab3c5', 0, 0, 16, 16); r('#4aa0e8', 2, 2, 12, 12); r('#9bd0ff', 4, 4, 5, 1); },
  lamp: (r) => { r('#2a2a38', 7.5, 4, 1, 12); r('#2a2a38', 5, 15, 6, 1); r('#2a2a38', 4, 2, 8, 1); r('#ffe08a', 5, 3, 6, 3); },
  floor_wood: (r) => { r('#b98a5a', 0, 0, 16, 16); r('#a87a4c', 0, 5, 16, 1); r('#a87a4c', 0, 11, 16, 1); r('#a87a4c', 8, 0, 1, 5); r('#a87a4c', 4, 6, 1, 5); },
  floor_tile: (r) => { r('#e9e4d6', 0, 0, 16, 16); r('#d6d0be', 0, 0, 16, 1); r('#d6d0be', 0, 0, 1, 16); },
  wall_in_top: (r) => { r('#d8c9ab', 0, 0, 16, 16); r('#e4d8bd', 0, 0, 16, 2); },
  wall_in_base: (r) => { r('#c9b995', 0, 0, 16, 16); r('#8a6a45', 0, 12, 16, 4); },
  rug: (r) => { r('#a94b52', 0, 0, 16, 16); r('#d98a8f', 2, 2, 12, 12); r('#a94b52', 4, 4, 8, 8); },
  bed: (r) => { r('#8a6a45', 0, 0, 16, 16); r('#e8e4d8', 1, 2, 14, 10); r('#4a7ad6', 1, 8, 14, 6); },
  shelf: (r) => { r('#7a5a3a', 0, 0, 16, 16); r('#5a3d22', 0, 7, 16, 1); r('#c0504d', 2, 2, 3, 5); r('#4d6fc0', 6, 2, 3, 5); r('#59b36a', 10, 2, 3, 5); r('#f0b429', 3, 9, 4, 5); },
  table: (r) => { r('rgba(0,0,0,.2)', 1, 12, 14, 3); r('#9a6b32', 1, 3, 14, 9); r('#b98a4c', 1, 3, 14, 2); },
  counter: (r) => { r('#c9a46a', 0, 2, 16, 12); r('#a8824a', 0, 12, 16, 2); r('#e0c08a', 0, 2, 16, 2); },
  mat: (r) => { r('#6b5a44', 1, 1, 14, 14); r('#8a7458', 2, 2, 12, 12); },
  window_in: (r) => { r('#d8c9ab', 0, 0, 16, 16); r('#7a5a3a', 3, 2, 10, 11); r('#9fd3ff', 4, 3, 8, 9); r('#e4f6ff', 4, 3, 8, 2); },
  stool: (r) => { r('rgba(0,0,0,.2)', 4, 12, 8, 3); r('#7a5a3a', 4, 5, 8, 8); r('#9a7a54', 4, 5, 8, 2); },
  plant: (r) => { r('#8a5a2b', 5, 9, 6, 6); r('#3f9650', 4, 2, 8, 8); r('#6ac06f', 6, 3, 3, 2); },
  crate: (r) => { r('#a8824a', 1, 1, 14, 14); r('#8a6a35', 1, 7, 14, 2); r('#8a6a35', 7, 1, 2, 14); },
};

/** Draws the placeholder tileset into the texture "tiles" unless real art was already loaded under that key. */
export function generateTileset(scene: Phaser.Scene): void {
  if (scene.textures.exists('tiles')) return;
  const rows = Math.ceil(TILE_NAMES.length / TILESET_COLUMNS);
  const tex = scene.textures.createCanvas('tiles', TILESET_COLUMNS * 16, rows * 16);
  if (!tex) return;
  const c = tex.getContext();
  const r: Rect = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  TILE_NAMES.forEach((name, i) => {
    c.save();
    c.translate((i % TILESET_COLUMNS) * 16, Math.floor(i / TILESET_COLUMNS) * 16);
    c.beginPath();
    c.rect(0, 0, 16, 16);
    c.clip();
    DRAW[name]?.(r);
    c.restore();
  });
  tex.refresh();
}

/** Colour of each tile on the minimap (by tile name, so it works with your own art too). */
export const TILE_MINI: Partial<Record<TileName, string>> = {
  grass: '#4f8a4a', grass_tuft: '#4f8a4a', grass_flower: '#4f8a4a', path: '#d9c391', water: '#2f6fc0', sand: '#cfc08a',
  tree_trunk: '#3a6b3a', canopy_low: '#2a6b3a', canopy_top: '#2a6b3a', roof_red: '#c0504d', roof_blue: '#4d6fc0',
  roof_pink: '#d46aa8', wall: '#efe4cf', wall_window: '#efe4cf', door: '#7a4f2b', fountain: '#4aa0e8', lamp: '#ffe08a',
  floor_wood: '#b98a5a', floor_tile: '#e9e4d6', wall_in_top: '#8a6a45', wall_in_base: '#8a6a45', rug: '#a94b52',
  bed: '#4a7ad6', shelf: '#7a5a3a', table: '#9a6b32', counter: '#c9a46a', mat: '#6b5a44', window_in: '#9fd3ff',
  stool: '#7a5a3a', plant: '#3f9650', crate: '#a8824a',
};
