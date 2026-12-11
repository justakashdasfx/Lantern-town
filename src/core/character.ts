import { input } from './input';

export type Dir = 'down' | 'up' | 'left' | 'right';
export type Kind = 'player' | 'npc' | 'remote';

/** Accessory flags. Combine with | (e.g. ACC.GLASSES | ACC.SCARF). */
export const ACC = { GLASSES: 1, SCARF: 2, PACK: 4, PHONES: 8, FLOWER: 16 } as const;

/** Indexes into the palettes in characterView.ts (see PALETTE_SIZES there). Optional fields default to 0. */
export interface Look {
  skin: number;
  /** Hairstyle: 0 crop, 1 curly puff, 2 long, 3 bun, 4 spiky. */
  hair: number;
  hairColor: number;
  top: number;
  /** Hat: 0 none, 1 cap, 2 beanie, 3 straw hat, 4 cat ears. */
  hat: number;
  /** Top pattern: 0 plain, 1 stripes, 2 dots, 3 overalls. */
  pattern?: number;
  hatColor?: number;
  pants?: number;
  shoes?: number;
  /** Bit flags from ACC. */
  acc?: number;
}

/** What a controller wants this frame: direction (each axis -1..1) and whether to run. */
export interface Intent {
  x: number;
  y: number;
  run: boolean;
}

/** Anything that decides how a character moves: touch input, an NPC brain, or (later) the network. */
export interface Controller {
  think(c: Character, dt: number): Intent;
}

/** The map answers one question: is this world point blocked? (Real collision arrives in F5.) */
export interface WorldQuery {
  blocked(x: number, y: number): boolean;
}
export const OPEN_WORLD: WorldQuery = { blocked: () => false };

export const WALK_SPEED = 58; // world units per second
export const RUN_MULT = 1.6;
const STOP: Intent = { x: 0, y: 0, run: false };

/** The same class is used for the player, NPCs and (later) remote players. */
export class Character {
  x: number;
  y: number;
  dir: Dir = 'down';
  moving = false;
  running = false;
  /** Per-character numbers for later systems (friendship, energy, job skill...). */
  readonly stats: Record<string, number> = {};

  constructor(
    readonly id: string,
    readonly kind: Kind,
    public name: string,
    public look: Look,
    public controller: Controller,
    x = 0,
    y = 0,
  ) {
    this.x = x;
    this.y = y;
  }

  update(dt: number, world: WorldQuery): void {
    const i = this.controller.think(this, dt);
    const m = Math.hypot(i.x, i.y);
    this.moving = m > 0.01;
    this.running = this.moving && i.run;
    if (!this.moving) return;

    const k = m > 1 ? 1 / m : 1;
    const step = WALK_SPEED * (i.run ? RUN_MULT : 1) * dt;
    const nx = this.x + i.x * k * step;
    if (!this.hits(nx, this.y, world)) this.x = nx;
    const ny = this.y + i.y * k * step;
    if (!this.hits(this.x, ny, world)) this.y = ny;

    this.dir = Math.abs(i.x) > Math.abs(i.y) ? (i.x > 0 ? 'right' : 'left') : i.y > 0 ? 'down' : 'up';
  }

  /** Feet box: 6 wide, 3 tall. */
  private hits(x: number, y: number, w: WorldQuery): boolean {
    return w.blocked(x - 3, y - 3) || w.blocked(x + 2, y - 3) || w.blocked(x - 3, y) || w.blocked(x + 2, y);
  }
}

/** The player: reads the console stick, D-pad and keyboard. */
export class LocalInput implements Controller {
  think(): Intent {
    const v = input.vector();
    return { x: v.x, y: v.y, run: input.run };
  }
}

/** Simple wandering NPC (real schedules arrive in B3). */
export class WanderBrain implements Controller {
  private tx: number | null = null;
  private ty = 0;
  private wait = 0;
  private stuck = 0;
  private lastX = 0;
  private lastY = 0;

  constructor(
    private homeX: number,
    private homeY: number,
    private radius = 48,
  ) {}

  think(c: Character, dt: number): Intent {
    if (this.wait > 0) {
      this.wait -= dt;
      return STOP;
    }
    if (this.tx === null) {
      this.tx = this.homeX + (Math.random() * 2 - 1) * this.radius;
      this.ty = this.homeY + (Math.random() * 2 - 1) * this.radius;
      this.stuck = 0;
    }
    const dx = this.tx - c.x;
    const dy = this.ty - c.y;
    const d = Math.hypot(dx, dy);
    this.stuck = Math.hypot(c.x - this.lastX, c.y - this.lastY) < 0.05 ? this.stuck + dt : 0;
    this.lastX = c.x;
    this.lastY = c.y;
    if (d < 2 || this.stuck > 1) {
      this.tx = null;
      this.wait = 1 + Math.random() * 3;
      return STOP;
    }
    return { x: (dx / d) * 0.6, y: (dy / d) * 0.6, run: false };
  }
}

/** Placeholder for live players (Phase 4): positions are pushed in, the character walks to them. */
export class RemoteFeed implements Controller {
  private tx: number | null = null;
  private ty = 0;

  push(x: number, y: number): void {
    this.tx = x;
    this.ty = y;
  }

  think(c: Character): Intent {
    if (this.tx === null) return STOP;
    const dx = this.tx - c.x;
    const dy = this.ty - c.y;
    const d = Math.hypot(dx, dy);
    if (d < 1) return STOP;
    const s = Math.min(1, d / 6);
    return { x: (dx / d) * s, y: (dy / d) * s, run: d > 40 };
  }
}
