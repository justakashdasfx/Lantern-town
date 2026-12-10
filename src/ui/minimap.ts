import type { Dir } from '../core/character';
import type { Tile } from '../core/pathfinding';
import { MAP_INFO } from '../data/maps';

const q = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;
interface Pt { x: number; y: number }

export interface MiniDraw {
  player: Pt & { dir: Dir };
  others: Pt[];
  route: Tile[] | null;
  doors: (Pt & { to: string })[];
  time: number;
}

/** The corner map overlay: current area, you, doors, other people, and the route to your chosen destination. */
export class MiniMap {
  isOpen = false;
  onPick: (dest: string | null) => void = () => {};
  private root = q('#mm');
  private cv = q<HTMLCanvasElement>('#mm canvas');
  private title = q('#mm .mmt');
  private chips = q('#mmd');
  private navEl = q('#nav');
  private base: HTMLCanvasElement | null = null;
  private w = 1;
  private h = 1;
  private S = 6;
  private dest: string | null = null;

  constructor() {
    q('#mm .mmx').addEventListener('click', () => this.hide());
  }

  setMap(key: string, base: HTMLCanvasElement, w: number, h: number): void {
    this.base = base;
    this.w = w;
    this.h = h;
    this.S = Math.max(5, Math.min(16, Math.floor(160 / w)));
    this.cv.width = w * this.S;
    this.cv.height = h * this.S;
    this.title.textContent = MAP_INFO[key]?.title ?? key;
    this.chips.innerHTML = '';
    Object.entries(MAP_INFO).forEach(([k, info]) => {
      if (k === key) return;
      const b = document.createElement('button');
      b.className = 'mmc' + (k === this.dest ? ' on' : '');
      b.dataset.d = k;
      b.textContent = info.title;
      b.addEventListener('click', () => this.onPick(this.dest === k ? null : k));
      this.chips.appendChild(b);
    });
  }

  setDest(d: string | null): void {
    this.dest = d;
    this.chips.querySelectorAll<HTMLElement>('.mmc').forEach((b) => b.classList.toggle('on', b.dataset.d === d));
  }

  toggle(): void {
    if (this.isOpen) this.hide();
    else this.show();
  }

  show(): void {
    this.isOpen = true;
    this.root.classList.remove('hide');
  }

  hide(): void {
    this.isOpen = false;
    this.root.classList.add('hide');
  }

  /** The small direction chip at the bottom of the display. */
  nav(info: { label: string; meters: number; angle: number } | null): void {
    if (!info) {
      this.navEl.classList.add('hide');
      return;
    }
    this.navEl.classList.remove('hide');
    (this.navEl.querySelector('i') as HTMLElement).style.transform = `rotate(${info.angle}rad)`;
    (this.navEl.querySelector('span') as HTMLElement).textContent = `${info.label} · ${info.meters} m`;
  }

  draw(d: MiniDraw): void {
    const g = this.cv.getContext('2d');
    if (!g || !this.base) return;
    const S = this.S;
    const P = (v: number) => (v / 16) * S;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, this.cv.width, this.cv.height);
    g.drawImage(this.base, 0, 0, this.w * S, this.h * S);

    if (d.route && d.route.length > 1) {
      g.save();
      g.setLineDash([S * 0.5, S * 0.5]);
      g.lineDashOffset = -d.time / 60;
      g.strokeStyle = '#ffb547';
      g.lineWidth = Math.max(2, S * 0.35);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(P(d.player.x), P(d.player.y - 4));
      d.route.slice(1).forEach(([tx, ty]) => g.lineTo((tx + 0.5) * S, (ty + 0.5) * S));
      g.stroke();
      g.restore();
    }

    const end = d.route ? d.route[d.route.length - 1] : null;
    d.doors.forEach((o) => {
      const hot = !!end && Math.floor(o.x / 16) === end[0] && Math.floor(o.y / 16) === end[1];
      if (hot) {
        g.fillStyle = `rgba(255,181,71,${0.5 + 0.4 * Math.sin(d.time / 200)})`;
        g.fillRect(P(o.x) - S * 0.6, P(o.y) - S * 0.6, S * 1.2, S * 1.2);
      }
      g.strokeStyle = '#fff';
      g.lineWidth = 1.5;
      g.strokeRect(P(o.x) - S * 0.45, P(o.y) - S * 0.45, S * 0.9, S * 0.9);
    });

    g.fillStyle = '#fff';
    d.others.forEach((o) => {
      g.beginPath();
      g.arc(P(o.x), P(o.y - 4), Math.max(1.5, S * 0.28), 0, Math.PI * 2);
      g.fill();
    });

    const ang = { down: Math.PI / 2, up: -Math.PI / 2, left: Math.PI, right: 0 }[d.player.dir];
    g.save();
    g.translate(P(d.player.x), P(d.player.y - 4));
    g.strokeStyle = `rgba(255,181,71,${0.6 - 0.4 * Math.abs(Math.sin(d.time / 300))})`;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, S * (1.1 + 0.3 * Math.abs(Math.sin(d.time / 300))), 0, Math.PI * 2);
    g.stroke();
    g.rotate(ang);
    g.fillStyle = '#fff';
    g.strokeStyle = '#0b0d12';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(S * 0.9, 0);
    g.lineTo(-S * 0.6, -S * 0.55);
    g.lineTo(-S * 0.3, 0);
    g.lineTo(-S * 0.6, S * 0.55);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
}
