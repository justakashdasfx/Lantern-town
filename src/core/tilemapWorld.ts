import Phaser from 'phaser';
import type { WorldQuery } from './character';

/** Collision from the map: any tile in the "collision" layer blocks movement; outside the map is blocked. */
export class TilemapWorld implements WorldQuery {
  constructor(private map: Phaser.Tilemaps.Tilemap) {}

  blockedTile(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= this.map.width || ty >= this.map.height) return true;
    const t = this.map.getTileAt(tx, ty, false, 'collision');
    return !!t && t.index > 0;
  }

  blocked(x: number, y: number): boolean {
    return this.blockedTile(Math.floor(x / 16), Math.floor(y / 16));
  }
}
