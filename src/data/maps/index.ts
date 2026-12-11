import Phaser from 'phaser';
import { prop } from '../../core/tiled';
import lanternRow from './lantern_row.json';
import home from './home.json';
import library from './library.json';
import boutique from './boutique.json';

/** Tiled JSON maps. Edit them in Tiled (layers: ground, decor, collision, above; object layers: doors, spawns). */
const MAPS: Record<string, unknown> = { lantern_row: lanternRow, home, library, boutique };

export function registerMaps(scene: Phaser.Scene): void {
  for (const [key, data] of Object.entries(MAPS)) {
    if (!scene.cache.tilemap.exists(key)) {
      scene.cache.tilemap.add(key, { format: Phaser.Tilemaps.Formats.TILED_JSON, data });
    }
  }
}

interface RawObj { x: number; y: number; width: number; height: number; properties?: unknown }
interface RawMap { properties?: unknown; layers: { name: string; objects?: RawObj[] }[] }
export interface Pt { x: number; y: number }
export interface MapInfo { title: string; doors: (Pt & { to: string })[] }

/** Names and door links of every map, read from the same JSON files (used by the map overlay and routing). */
export const MAP_INFO: Record<string, MapInfo> = Object.fromEntries(
  Object.entries(MAPS).map(([key, data]) => {
    const m = data as RawMap;
    const doors = (m.layers.find((l) => l.name === 'doors')?.objects ?? []).map((o) => ({
      x: o.x + o.width / 2,
      y: o.y + o.height / 2,
      to: String(prop(o.properties, 'to')),
    }));
    return [key, { title: String(prop(m.properties, 'title') ?? key), doors }];
  }),
);

/** The door to walk through next to get from one map to another (nearest door when several lead the same way). */
export function nextHop(from: string, to: string, near: Pt): Pt | null {
  const seen = new Set([from]);
  const queue: { map: string; first: Pt | null }[] = [{ map: from, first: null }];
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    const doors = MAP_INFO[cur.map]?.doors ?? [];
    for (const d of doors) {
      if (seen.has(d.to)) continue;
      seen.add(d.to);
      const first =
        cur.first ??
        doors
          .filter((o) => o.to === d.to)
          .sort((a, b) => Math.hypot(a.x - near.x, a.y - near.y) - Math.hypot(b.x - near.x, b.y - near.y))[0];
      if (d.to === to) return first;
      queue.push({ map: d.to, first });
    }
  }
  return null;
}
