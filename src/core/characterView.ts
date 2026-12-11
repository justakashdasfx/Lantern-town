import Phaser from 'phaser';
import { drawCharacter, type PixelPainter } from '../art/characterArt';
import type { Character } from './character';

/** Draws a Character with the code-drawn art set (real sprites can replace it later). */
export class CharacterView {
  readonly root: Phaser.GameObjects.Container;
  private g: Phaser.GameObjects.Graphics;
  private paint: PixelPainter;

  constructor(scene: Phaser.Scene, readonly c: Character) {
    this.g = scene.add.graphics();
    this.paint = {
      rect: (color, x, y, w, h, alpha = 1) => {
        this.g.fillStyle(color, alpha);
        this.g.fillRect(x, y, w, h);
      },
    };
    this.root = scene.add.container(c.x, c.y, [this.g]);
    this.draw(0);
  }

  update(time: number): void {
    this.root.setPosition(Math.round(this.c.x), Math.round(this.c.y));
    this.root.setDepth(this.c.y);
    const step = this.c.moving ? (Math.floor(time / (this.c.running ? 90 : 150)) % 2) + 1 : 0;
    this.draw(step);
  }

  private draw(step: number): void {
    const { g, c } = this;
    g.clear();
    // soft contact shadow
    g.fillStyle(0x000000, 0.22).fillEllipse(-7, -2, 14, 4);
    drawCharacter(this.paint, c.look, c.dir, step);
  }
}
