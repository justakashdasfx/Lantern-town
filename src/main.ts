import './ui/debug';
import Phaser from 'phaser';
import './ui/shell.css';
import { COLORS } from './core/constants';
import { input } from './core/input';
import { initShell } from './ui/shell';
import { BootScene } from './scenes/BootScene';
import { WorldScene } from './scenes/WorldScene';

initShell();
input.init();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'gs',
  width: '100%',
  height: '100%',
  backgroundColor: COLORS.bg,
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  disableContextMenu: true,
  banner: false,
  input: { activePointers: 3 },
  fps: { target: 60 },
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.NO_CENTER },
  scene: [BootScene, WorldScene],
});
