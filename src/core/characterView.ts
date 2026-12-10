import Phaser from 'phaser';
import type { Character } from './character';

const SKIN = [0xf6d3b0, 0xe0ac80, 0xb97c52, 0x7a4a2d];
const HAIR = [0x2a1d18, 0x6b3f1f, 0xd9a441, 0xc2455d, 0x5bb8e8];
const TOP = [0xe8e4d8, 0x4a7ad6, 0xd95b8a, 0x59b36a, 0xf0b429, 0x7a56c8];
const HAT = [0, 0xd94a4a, 0xe6d59b, 0x444455];

/** Placeholder drawing of a Character. F6 replaces this with the layered art system. */
export class CharacterView {
  readonly root: Phaser.GameObjects.Container;
  private g: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, readonly c: Character) {
    this.g = scene.add.graphics();
    this.root = scene.add.container(c.x, c.y, [this.g]);
    this.draw(0);
  }

  update(time: number): void {
    this.root.setPosition(Math.round(this.c.x), Math.round(this.c.y));
    this.root.setDepth(this.c.y);
    this.draw(time);
  }

  private draw(t: number): void {
    const { g, c } = this;
    const L = c.look;
    const step = c.moving ? Math.floor(t / (c.running ? 80 : 120)) % 2 : 0;
    const lift = c.moving ? (step ? 1 : 0) : 0;
    g.clear();
    g.fillStyle(0x000000, 0.28).fillEllipse(0, -1, 12, 4);
    g.fillStyle(0x2b3a6b, 1);
    g.fillRect(-4, -7, 3, 6 - lift);
    g.fillRect(1, -7, 3, 6 - (c.moving ? 1 - lift : 0));
    g.fillStyle(TOP[L.top % TOP.length], 1).fillRect(-5, -14, 10, 7);
    g.fillStyle(0x000000, 0.15).fillRect(3, -14, 2, 7);
    g.fillStyle(TOP[L.top % TOP.length], 1).fillRect(-7, -13, 2, 5).fillRect(5, -13, 2, 5);
    g.fillStyle(SKIN[L.skin % SKIN.length], 1).fillRect(-7, -8, 2, 2).fillRect(5, -8, 2, 2).fillRect(-4.5, -23, 9, 9);
    g.fillStyle(HAIR[L.hairColor % HAIR.length], 1).fillRect(-5, -25, 10, c.dir === 'up' ? 9 : 4);
    g.fillStyle(0x2a1f2d, 1);
    if (c.dir === 'down') g.fillRect(-2.5, -19, 1.5, 2).fillRect(1, -19, 1.5, 2);
    else if (c.dir === 'left') g.fillRect(-3.5, -19, 1.5, 2);
    else if (c.dir === 'right') g.fillRect(2, -19, 1.5, 2);
    const hat = HAT[L.hat % HAT.length];
    if (hat) g.fillStyle(hat, 1).fillRect(-5.5, -28, 11, 4);
  }
}
