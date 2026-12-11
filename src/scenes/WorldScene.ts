import Phaser from 'phaser';
import { ACC, Character, WanderBrain } from '../core/character';
import { CharacterView } from '../core/characterView';
import { COLORS } from '../core/constants';
import { input } from '../core/input';
import { state } from '../core/state';
import { prop } from '../core/tiled';
import { TilemapWorld } from '../core/tilemapWorld';
import * as ui from '../ui/shell';
import { TILE_MINI, TILE_NAMES } from '../art/tileset';
import { findPath, type Tile } from '../core/pathfinding';
import { MAP_INFO, nextHop } from '../data/maps';
import { MiniMap } from '../ui/minimap';

interface Door {
  rect: Phaser.Geom.Rectangle;
  to: string;
  spawn: string;
}
interface SceneData {
  map?: string;
  spawn?: string;
}

const [FR, FG, FB] = [COLORS.bg >> 16, (COLORS.bg >> 8) & 255, COLORS.bg & 255];

/** Plays any map (outdoor or interior): layers, collision, doors with fades, spawns, camera. */
export class WorldScene extends Phaser.Scene {
  private map!: Phaser.Tilemaps.Tilemap;
  private world!: TilemapWorld;
  private doors: Door[] = [];
  private chars: Character[] = [];
  private views: CharacterView[] = [];
  private armed = false;
  private going = false;
  private interior = false;
  private mini = new MiniMap();
  private route: Tile[] | null = null;
  private lastTile = '';
  private lastDraw = 0;
  /** Input listeners this scene added, so shutdown removes only its own. */
  private bound: [string, () => void][] = [];

  constructor() {
    super('World');
  }

  create(data: SceneData): void {
    const key = data.map ?? state.map;
    state.map = key;
    this.going = false;
    this.doors = [];
    input.enabled = true;

    this.map = this.make.tilemap({ key });
    const tiles = this.map.addTilesetImage('tiles', 'tiles');
    if (!tiles) throw new Error('Tileset "tiles" is missing');
    this.map.createLayer('ground', tiles)?.setDepth(-3);
    this.map.createLayer('decor', tiles)?.setDepth(-2);
    this.map.createLayer('above', tiles)?.setDepth(100000);
    this.world = new TilemapWorld(this.map);
    this.interior = prop(this.map.properties, 'interior') === true;

    this.map.getObjectLayer('doors')?.objects.forEach((o) => {
      this.doors.push({
        rect: new Phaser.Geom.Rectangle(o.x ?? 0, o.y ?? 0, o.width ?? 16, o.height ?? 16),
        to: String(prop(o.properties, 'to')),
        spawn: String(prop(o.properties, 'spawn') ?? 'start'),
      });
    });
    const spawns = this.map.getObjectLayer('spawns')?.objects ?? [];
    const sp = spawns.find((o) => o.name === (data.spawn ?? 'start')) ?? spawns[0];
    const p = state.player;
    p.x = sp?.x ?? 32;
    p.y = sp?.y ?? 32;
    p.dir = 'down';

    this.chars = [p];
    if (!this.interior) {
      // Kept in state so NPCs stay where they were when you come back out of a building.
      state.npcs[key] ??= [
        new Character('n1', 'npc', 'Mira', { skin: 2, hair: 2, hairColor: 3, top: 2, hat: 3, hatColor: 3, pattern: 2, acc: ACC.FLOWER, shoes: 2 }, new WanderBrain(200, 150), 200, 150),
        new Character('n2', 'npc', 'Ben', { skin: 0, hair: 4, hairColor: 1, top: 3, hat: 0, pattern: 1, pants: 2, acc: ACC.GLASSES | ACC.PACK }, new WanderBrain(300, 160), 300, 160),
        new Character('n3', 'npc', 'Juno', { skin: 3, hair: 1, hairColor: 0, top: 4, hat: 0, pattern: 3, pants: 1, shoes: 3, acc: ACC.PHONES }, new WanderBrain(120, 150), 120, 150),
        new Character('n4', 'npc', 'Otto', { skin: 0, hair: 3, hairColor: 5, top: 6, hat: 0, pants: 2, acc: ACC.GLASSES | ACC.SCARF }, new WanderBrain(170, 200), 170, 200),
        new Character('n5', 'npc', 'Nia', { skin: 1, hair: 2, hairColor: 6, top: 7, hat: 4, hatColor: 6, pattern: 1, shoes: 1, acc: ACC.PACK }, new WanderBrain(400, 150), 400, 150),
      ];
      this.chars.push(...state.npcs[key]);
    }
    this.views = this.chars.map((c) => new CharacterView(this, c));
    this.armed = !this.inDoor();
    this.mini.setMap(key, this.buildMini(), this.map.width, this.map.height);
    this.mini.setDest(state.dest);
    this.mini.onPick = (d) => {
      state.dest = d;
      this.mini.setDest(d);
      this.refreshRoute(true);
      ui.toast(d ? `Route: ${MAP_INFO[d].title}` : 'Route cleared');
    };
    this.refreshRoute(true);

    const cam = this.cameras.main;
    cam.setBackgroundColor(COLORS.bg);
    cam.roundPixels = true;
    cam.startFollow(this.views[0].root, true, 0.15, 0.15);
    this.fit();
    this.scale.on('resize', this.fit, this);
    cam.fadeIn(250, FR, FG, FB);

    ui.setCoins(state.coins);
    ui.setCreatures(state.creatures.found, state.creatures.total);
    ui.toast(String(prop(this.map.properties, 'title') ?? key));
    this.bound = [];
    this.bind('A', () => ui.toast('A: interact'));
    this.bind('E', () => ui.toast('Emote'));
    this.bind('BAG', () => ui.toast('Bag (sheets arrive in F11)'));
    this.bind('MENU', () => ui.toast('Menu (sheets arrive in F11)'));
    this.bind('MAP', () => this.mini.toggle());
    this.bind('BACK', () => (this.mini.isOpen ? this.mini.hide() : ui.toast('Back')));
    this.bind('SELECT', () => {
      const next = ui.LAYOUTS[(ui.LAYOUTS.indexOf(ui.getLayout()) + 1) % ui.LAYOUTS.length];
      ui.setLayout(next);
      ui.toast(`Controls: ${next}`);
    });
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.fit, this);
      this.bound.forEach(([ev, fn]) => input.off(ev, fn, this));
      this.bound = [];
      this.mini.hide();
    });
  }

  private bind(ev: string, fn: () => void): void {
    input.on(ev, fn, this);
    this.bound.push([ev, fn]);
  }

  update(time: number, delta: number): void {
    if (this.going) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.chars.forEach((c) => c.update(dt, this.world));
    this.views.forEach((v) => v.update(time));
    this.refreshRoute();
    if (time - this.lastDraw > 80) {
      this.lastDraw = time;
      this.drawMini(time);
    }
    const door = this.inDoor();
    if (!door) {
      this.armed = true;
      return;
    }
    if (this.armed) this.go(door);
  }

  /** One pixel per tile, coloured by tile type, for the map overlay. */
  private buildMini(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.map.width;
    c.height = this.map.height;
    const g = c.getContext('2d') as CanvasRenderingContext2D;
    ['ground', 'decor', 'above'].forEach((name) => {
      this.map.getLayer(name)?.data.forEach((row, y) =>
        row.forEach((t, x) => {
          const col = t.index > 0 ? TILE_MINI[TILE_NAMES[t.index - 1]] : undefined;
          if (col) {
            g.fillStyle = col;
            g.fillRect(x, y, 1, 1);
          }
        }),
      );
    });
    return c;
  }

  /** Works out the walking route to the chosen destination (re-done whenever you change tile). */
  private refreshRoute(force = false): void {
    const p = state.player;
    const here: Tile = [Math.floor(p.x / 16), Math.floor((p.y - 1) / 16)];
    const key = `${here[0]},${here[1]}`;
    if (!force && key === this.lastTile) return;
    this.lastTile = key;
    this.route = null;
    if (state.dest && state.dest === state.map) {
      ui.toast(`Arrived: ${MAP_INFO[state.dest].title}`);
      state.dest = null;
      this.mini.setDest(null);
    }
    if (!state.dest) return;
    const hop = nextHop(state.map, state.dest, p);
    if (!hop) return;
    this.route = findPath((x, y) => this.world.blockedTile(x, y), this.map.width, this.map.height, here, [
      Math.floor(hop.x / 16),
      Math.floor(hop.y / 16),
    ]);
  }

  private drawMini(time: number): void {
    const p = state.player;
    if (this.route && state.dest) {
      const a = this.route[Math.min(3, this.route.length - 1)];
      this.mini.nav({
        label: MAP_INFO[state.dest].title,
        meters: this.route.length * 2,
        angle: Math.atan2(a[1] * 16 + 8 - (p.y - 4), a[0] * 16 + 8 - p.x),
      });
    } else {
      this.mini.nav(null);
    }
    if (!this.mini.isOpen) return;
    this.mini.draw({
      player: { x: p.x, y: p.y, dir: p.dir },
      others: this.chars.filter((c) => c !== p).map((c) => ({ x: c.x, y: c.y })),
      route: this.route,
      doors: this.doors.map((d) => ({ x: d.rect.centerX, y: d.rect.centerY, to: d.to })),
      time,
    });
  }

  private inDoor(): Door | undefined {
    const p = state.player;
    return this.doors.find((d) => d.rect.contains(p.x, p.y - 1));
  }

  private go(d: Door): void {
    this.going = true;
    input.enabled = false;
    const cam = this.cameras.main;
    cam.once('camerafadeoutcomplete', () => this.scene.restart({ map: d.to, spawn: d.spawn }));
    cam.fadeOut(200, FR, FG, FB);
  }

  private fit(): void {
    const { width: w, height: h } = this.scale;
    const cam = this.cameras.main;
    const mw = this.map.widthInPixels;
    const mh = this.map.heightInPixels;
    const base = Math.max(2, Math.floor(Math.min(w, h) / 160));
    const zoom = this.interior ? Math.max(base, Math.min(Math.floor(Math.min(w / mw, h / mh)), base + 1)) : base;
    this.cameras.resize(w, h);
    cam.setZoom(zoom);
    const vw = w / zoom;
    const vh = h / zoom;
    cam.setBounds(mw >= vw ? 0 : -(vw - mw) / 2, mh >= vh ? 0 : -(vh - mh) / 2, Math.max(mw, vw), Math.max(mh, vh));
  }
}
