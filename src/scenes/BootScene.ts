import Phaser from 'phaser';
import { generateTileset } from '../art/tileset';
import { state } from '../core/state';
import { registerMaps } from '../data/maps';

/** Registers maps, loads any real art listed in assets/manifest.json, draws placeholders for the rest. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.json('manifest', 'assets/manifest.json');
  }

  create(): void {
    registerMaps(this);
    const manifest = this.cache.json.get('manifest') as { images?: Record<string, string> } | undefined;
    const images = Object.entries(manifest?.images ?? {});
    if (images.length === 0) {
      this.finish();
      return;
    }
    images.forEach(([key, file]) => this.load.image(key, `assets/${file}`));
    this.load.once('complete', () => this.finish());
    this.load.start();
  }

  private finish(): void {
    generateTileset(this);
    this.scene.start('World', { map: state.map, spawn: 'start' });
  }
}
