import Phaser from 'phaser';
import { ACC, type Character } from './character';

export const SKIN = [0xf6d3b0, 0xe0ac80, 0xb97c52, 0x7a4a2d];
export const HAIR = [0x2a1d18, 0x6b3f1f, 0xd9a441, 0xc2455d, 0x5bb8e8, 0xe9e6f0, 0x8a5bd6];
export const TOP = [0xe8e4d8, 0x4a7ad6, 0xd95b8a, 0x59b36a, 0xf0b429, 0x7a56c8, 0xe2693a, 0x2f9d9d];
export const PANTS = [0x2b3a6b, 0x3a3a44, 0x7a5a3a, 0x4f6f52];
export const SHOES = [0x2b2b35, 0xf2efe6, 0xd94a4a, 0x4a7ad6];

/** How many options each Look field has (for the character creator in B5). */
export const PALETTE_SIZES = {
  skin: SKIN.length,
  hair: 5,
  hairColor: HAIR.length,
  top: TOP.length,
  hat: 5,
  pattern: 4,
  hatColor: TOP.length,
  pants: PANTS.length,
  shoes: SHOES.length,
};

const DARK = 0x2a1f2d;
const FRAME = 0x3b2f4a;
const PHONE = 0x3a3f4f;
const ACCENT = 0xffb547;

const darker = (col: number, k = 0.7): number =>
  (Math.round(((col >> 16) & 255) * k) << 16) | (Math.round(((col >> 8) & 255) * k) << 8) | Math.round((col & 255) * k);

/**
 * Placeholder pixel drawing of a Character (all rects, no image files).
 * Fun bits: blinking, breathing, arm/leg swing, dust puffs when running,
 * blush, five hairstyles, four hats, glasses/scarf/backpack/headphones/flower,
 * and a floating music note when a headphones wearer stands still for a while.
 */
export class CharacterView {
  readonly root: Phaser.GameObjects.Container;
  private g: Phaser.GameObjects.Graphics;
  private phase: number;
  private still = 0;
  private last = 0;

  constructor(scene: Phaser.Scene, readonly c: Character) {
    this.g = scene.add.graphics();
    this.root = scene.add.container(c.x, c.y, [this.g]);
    let h = 0;
    for (const ch of c.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    this.phase = h % 3000; // so everyone blinks and breathes out of sync
    this.draw(0);
  }

  update(time: number): void {
    const dt = this.last ? time - this.last : 0;
    this.last = time;
    this.still = this.c.moving ? 0 : this.still + dt;
    this.root.setPosition(Math.round(this.c.x), Math.round(this.c.y));
    this.root.setDepth(this.c.y);
    this.draw(time);
  }

  private draw(t: number): void {
    const { g, c } = this;
    const L = c.look;
    const skin = SKIN[L.skin % SKIN.length];
    const hc = HAIR[L.hairColor % HAIR.length];
    const topCol = TOP[L.top % TOP.length];
    const pants = PANTS[(L.pants ?? 0) % PANTS.length];
    const shoes = SHOES[(L.shoes ?? 0) % SHOES.length];
    const hatCol = TOP[(L.hatColor ?? L.top + 2) % TOP.length];
    const pack = TOP[(L.top + 5) % TOP.length];
    const scarf = TOP[(L.top + 3) % TOP.length];
    const acc = L.acc ?? 0;
    const pattern = (L.pattern ?? 0) % 4;
    const style = L.hair % 5;
    const hat = L.hat % 5;

    const front = c.dir === 'down';
    const back = c.dir === 'up';
    const side = !front && !back;
    const sx = c.dir === 'left' ? -1 : 1;

    const moving = c.moving;
    const step = moving ? Math.floor(t / (c.running ? 80 : 120)) % 2 : 0;
    const idle = moving ? 0 : Math.floor((t + this.phase) / 800) % 2;
    const u = -(moving ? step : idle); // upper body bounce / breathing
    const blink = (t + this.phase) % 3400 < 130;
    const sw = moving ? (step ? 1 : -1) : 0; // arm swing

    const R = (col: number, x: number, y: number, w: number, h: number, a = 1): void => {
      g.fillStyle(col, a).fillRect(x, y, w, h);
    };
    /** Same as R, but x/w are written for a right-facing character and mirrored when facing left. */
    const S = (col: number, x: number, y: number, w: number, h: number, a = 1): void => {
      R(col, sx > 0 ? x : -(x + w), y, w, h, a);
    };

    g.clear();
    g.fillStyle(0x000000, 0.28).fillEllipse(0, -1, side ? 10 : 12, 4);

    // Dust puffs behind a running character
    if (c.running) {
      const o = step ? 0 : 2;
      g.fillStyle(0xffffff, 0.35);
      if (side) {
        g.fillRect(sx > 0 ? -9 - o : 7 + o, -3, 2, 2);
        g.fillRect(sx > 0 ? -12 - o : 10 + o, -6, 2, 2);
      } else if (front) {
        g.fillRect(-6, -5 - o, 2, 2);
        g.fillRect(4, -7 + o, 2, 2);
      } else {
        g.fillRect(-6, o, 2, 2);
        g.fillRect(4, 2 - o, 2, 2);
      }
    }

    // Backpack seen from the side sits behind the body
    if (side && acc & ACC.PACK) {
      S(pack, -7, -13 + u, 4, 7);
      S(0xffffff, -7, -13 + u, 4, 1, 0.2);
    }

    // Legs and shoes
    if (side) {
      const o = moving ? (step ? 2 : -2) : 0;
      const xs = o ? [-2 + o, -2 - o] : [-2];
      xs.forEach((x) => {
        const lift = o && x > -2 ? 1 : 0;
        S(pants, x, -7, 3, 6 - lift);
        S(shoes, x, -3 - lift, 4, 2);
      });
    } else {
      const lL = moving ? (step ? 1 : 0) : 0;
      const lR = moving ? (step ? 0 : 1) : 0;
      R(pants, -4, -7, 3, 6 - lL);
      R(pants, 1, -7, 3, 6 - lR);
      R(shoes, -5, -3 - lL, 4, 2);
      R(shoes, 1, -3 - lR, 4, 2);
    }

    // Torso
    const tx = side ? -3 : -5;
    const tw = side ? 6 : 10;
    R(pants, side ? -3 : -4, -8, side ? 6 : 8, 2);
    R(topCol, tx, -14 + u, tw, 7);
    R(0x000000, tx + tw - 2, -14 + u, 2, 7, 0.15);
    if (pattern === 1) {
      R(0xffffff, tx, -12 + u, tw, 1, 0.35);
      R(0xffffff, tx, -9 + u, tw, 1, 0.35);
    } else if (pattern === 2) {
      for (let x = tx + 1; x < tx + tw - 1; x += 3) R(0xffffff, x, -12 + u, 1, 1, 0.7);
      for (let x = tx + 2; x < tx + tw - 1; x += 3) R(0xffffff, x, -9 + u, 1, 1, 0.7);
    } else if (pattern === 3) {
      if (front) {
        R(pants, -4, -14 + u, 2, 4);
        R(pants, 2, -14 + u, 2, 4);
        R(pants, -3, -11 + u, 6, 4);
        R(0xffd166, -3, -11 + u, 1, 1);
        R(0xffd166, 2, -11 + u, 1, 1);
      } else if (back) {
        R(pants, -4, -14 + u, 2, 4);
        R(pants, 2, -14 + u, 2, 4);
        R(pants, -5, -10 + u, 10, 3);
      } else {
        R(pants, tx, -11 + u, tw, 4);
        R(pants, -1, -14 + u, 2, 3);
      }
    }

    // Backpack: over the back, or just the straps from the front / side
    if (acc & ACC.PACK) {
      if (back) {
        R(pack, -4, -13 + u, 8, 8);
        R(0x000000, -4, -13 + u, 8, 2, 0.2);
        R(0xffffff, -4, -13 + u, 8, 1, 0.15);
      } else if (front) {
        R(darker(pack), -4, -14 + u, 1, 5);
        R(darker(pack), 3, -14 + u, 1, 5);
      } else {
        S(darker(pack), -3, -13 + u, 1, 5);
      }
    }

    // Arms (swing opposite to each other)
    if (side) {
      R(topCol, -1, -13 + u + sw, 2, 5);
      R(skin, -1, -8 + u + sw, 2, 2);
    } else {
      R(topCol, -7, -13 + u + sw, 2, 5);
      R(skin, -7, -8 + u + sw, 2, 2);
      R(topCol, 5, -13 + u - sw, 2, 5);
      R(skin, 5, -8 + u - sw, 2, 2);
    }

    // Scarf, with a tail that flutters while moving
    if (acc & ACC.SCARF) {
      R(scarf, tx, -14 + u, tw, 3);
      R(0x000000, tx, -13 + u, tw, 1, 0.15);
      if (side) {
        S(scarf, -6, -13 + u, 3, 2);
        S(scarf, -8, -12 + u + step, 2, 2);
      } else {
        R(scarf, 2, -12 + u, 2, 5);
      }
    }

    // Head
    R(skin, -5, -23 + u, 10, 9);
    if (side) S(darker(skin, 0.85), -1, -19 + u, 2, 2);

    // Face
    const eye = (x: number): void => {
      if (blink) R(DARK, x, -18 + u, 2, 1);
      else {
        R(DARK, x, -19 + u, 2, 2);
        R(0xffffff, x, -19 + u, 1, 1, 0.9);
      }
    };
    if (front) {
      eye(-3);
      eye(1);
      R(0xff8fa3, -4, -16 + u, 2, 1, 0.45);
      R(0xff8fa3, 2, -16 + u, 2, 1, 0.45);
      if (c.running) R(0x7a3030, -1, -16 + u, 2, 2);
      else {
        R(0xb5605a, -2, -16 + u, 1, 1);
        R(0xb5605a, 1, -16 + u, 1, 1);
        R(0xb5605a, -1, -15 + u, 2, 1);
      }
    } else if (side) {
      eye(sx > 0 ? 2 : -4);
      R(0xff8fa3, sx > 0 ? 0 : -2, -16 + u, 2, 1, 0.45);
      R(c.running ? 0x7a3030 : 0xb5605a, sx > 0 ? 3 : -5, -15 + u, 2, 1);
    }

    // Glasses
    if (acc & ACC.GLASSES && !back) {
      const lens = (x0: number): void => {
        R(0xbfe6ff, x0 + 1, -19 + u, 2, 2, 0.25);
        R(FRAME, x0 + 1, -20 + u, 2, 1);
        R(FRAME, x0 + 1, -17 + u, 2, 1);
        R(FRAME, x0, -19 + u, 1, 2);
        R(FRAME, x0 + 3, -19 + u, 1, 2);
      };
      if (front) {
        lens(-4);
        lens(0);
      } else {
        lens(sx > 0 ? 1 : -5);
        R(FRAME, sx > 0 ? -5 : -1, -19 + u, 6, 1);
      }
    }

    // Hair
    const hairBack = (): void => R(0x000000, -5, -17 + u, 10, 2, 0.12);
    if (front) {
      if (style === 0) {
        R(hc, -5, -25 + u, 10, 4);
        R(hc, -5, -21 + u, 6, 1);
        R(hc, -5, -21 + u, 1, 2);
        R(hc, 4, -21 + u, 1, 2);
      } else if (style === 1) {
        R(hc, -6, -26 + u, 12, 5);
        R(hc, -7, -24 + u, 2, 3);
        R(hc, 5, -24 + u, 2, 3);
        R(hc, -3, -27 + u, 6, 1);
        R(0xffffff, -4, -25 + u, 3, 1, 0.18);
      } else if (style === 2) {
        R(hc, -5, -25 + u, 10, 4);
        R(hc, -5, -21 + u, 3, 1);
        R(hc, -6, -23 + u, 2, 10);
        R(hc, 4, -23 + u, 2, 10);
      } else if (style === 3) {
        R(hc, -5, -25 + u, 10, 4);
        R(hc, -5, -21 + u, 10, 1);
        if (hat === 0) {
          R(hc, -2, -29 + u, 4, 4);
          R(0xffffff, -2, -29 + u, 2, 1, 0.2);
          R(ACCENT, -2, -26 + u, 4, 1);
        }
      } else {
        R(hc, -5, -24 + u, 10, 3);
        R(hc, -5, -27 + u, 2, 3);
        R(hc, -1, -28 + u, 2, 4);
        R(hc, 3, -27 + u, 2, 3);
      }
    } else if (back) {
      R(hc, -5, -25 + u, 10, 10);
      if (style === 1) {
        R(hc, -6, -26 + u, 12, 12);
        R(hc, -3, -27 + u, 6, 1);
      } else if (style === 2) R(hc, -6, -25 + u, 12, 14);
      else if (style === 3 && hat === 0) {
        R(hc, -2, -29 + u, 4, 4);
        R(ACCENT, -2, -26 + u, 4, 1);
      } else if (style === 4) {
        R(hc, -5, -27 + u, 2, 3);
        R(hc, -1, -28 + u, 2, 4);
        R(hc, 3, -27 + u, 2, 3);
      }
      hairBack();
    } else {
      S(hc, -5, -25 + u, 10, 4);
      if (style === 0) {
        S(hc, -5, -21 + u, 4, 4);
        S(hc, 1, -21 + u, 4, 1);
      } else if (style === 1) {
        S(hc, -6, -26 + u, 12, 5);
        S(hc, -7, -22 + u, 4, 5);
        S(hc, -3, -27 + u, 6, 1);
      } else if (style === 2) {
        S(hc, -5, -21 + u, 4, 4);
        S(hc, -6, -21 + u, 5, 9);
      } else if (style === 3) {
        S(hc, -5, -21 + u, 4, 3);
        if (hat === 0) {
          S(hc, -4, -29 + u, 4, 4);
          S(ACCENT, -4, -26 + u, 4, 1);
        }
      } else {
        S(hc, -5, -27 + u, 2, 3);
        S(hc, -2, -28 + u, 2, 4);
        S(hc, 1, -27 + u, 2, 3);
        S(hc, -5, -21 + u, 3, 3);
      }
    }

    // Headphones
    if (acc & ACC.PHONES) {
      if (side) {
        R(PHONE, -5, -26 + u, 10, 1);
        S(PHONE, -2, -22 + u, 4, 5);
        S(ACCENT, -1, -20 + u, 2, 1);
      } else {
        R(PHONE, -6, -26 + u, 12, 1);
        R(PHONE, -6, -25 + u, 1, 3);
        R(PHONE, 5, -25 + u, 1, 3);
        R(PHONE, -6, -22 + u, 2, 5);
        R(PHONE, 4, -22 + u, 2, 5);
        R(ACCENT, -6, -20 + u, 1, 2);
        R(ACCENT, 5, -20 + u, 1, 2);
      }
    }

    // Hats
    const hatDark = darker(hatCol);
    if (hat === 1) {
      R(hatCol, -5, -27 + u, 10, 4);
      R(hatDark, -1, -28 + u, 2, 1);
      if (front) R(hatDark, -6, -24 + u, 12, 2);
      else if (side) S(hatDark, 3, -24 + u, 5, 2);
    } else if (hat === 2) {
      R(hatCol, -6, -27 + u, 12, 5);
      R(hatDark, -6, -23 + u, 12, 2);
      R(0xf2efe6, -2, -30 + u, 4, 3);
    } else if (hat === 3) {
      R(0xe6d59b, -8, -24 + u, 16, 2);
      R(0xe6d59b, -5, -28 + u, 10, 4);
      R(hatCol, -5, -25 + u, 10, 1);
    } else if (hat === 4) {
      R(hatCol, -5, -28 + u, 3, 4);
      R(hatCol, 2, -28 + u, 3, 4);
      R(0xffb3c7, -4, -27 + u, 1, 2);
      R(0xffb3c7, 3, -27 + u, 1, 2);
      R(hatCol, -5, -25 + u, 10, 1);
    }

    // Flower pinned on the side of the head / hat
    if (acc & ACC.FLOWER) {
      if (side) {
        S(0xff8fb1, -3, -25 + u, 3, 3);
        S(0xffe066, -2, -24 + u, 1, 1);
      } else {
        R(0xff8fb1, 3, -25 + u, 3, 3);
        R(0xffe066, 4, -24 + u, 1, 1);
      }
    }

    // A music note drifts up when a headphones wearer stands still for a while
    if (acc & ACC.PHONES && this.still > 3500) {
      const fy = Math.round(Math.sin(t / 260) * 1.5);
      const a = 0.65 + 0.35 * Math.sin(t / 200);
      R(ACCENT, 6, -35 + fy, 1, 4, a);
      R(ACCENT, 4, -32 + fy, 2, 2, a);
      R(ACCENT, 7, -35 + fy, 1, 1, a);
    }
  }
}
