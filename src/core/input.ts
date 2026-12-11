import Phaser from 'phaser';

/** Every tap-style button in the console shell. B is a hold (run) and has no event. */
export type Action = 'A' | 'E' | 'BAG' | 'BACK' | 'MENU' | 'MAP' | 'SELECT';

const DPAD = ['U', 'D', 'L', 'R'];
const MOVE_KEYS: Record<string, string> = {
  ArrowUp: 'U', KeyW: 'U', ArrowDown: 'D', KeyS: 'D',
  ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R',
};
const ACTION_KEYS: Record<string, Action> = {
  KeyZ: 'A', Space: 'A', Enter: 'A', KeyE: 'E', KeyB: 'BAG',
  KeyM: 'MENU', KeyN: 'MAP', Tab: 'SELECT', Escape: 'BACK',
};

const q = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;

/**
 * One input layer for the whole game. Touch stick, D-pad, console keys and keyboard all end up here.
 * Game code reads `vector()` and `run`, and listens for action events: input.on('A', fn).
 */
class InputHub extends Phaser.Events.EventEmitter {
  private stickX = 0;
  private stickY = 0;
  private stickPointer: number | null = null;
  private digital = new Set<string>();
  private runHeld = new Set<string>();

  /** Set false while a menu sheet is open so the character stops moving. */
  enabled = true;

  get run(): boolean {
    return this.enabled && this.runHeld.size > 0;
  }

  /** Movement intent, each axis -1..1, length capped at 1. */
  vector(): { x: number; y: number } {
    if (!this.enabled) return { x: 0, y: 0 };
    let x = this.stickX;
    let y = this.stickY;
    if (Math.hypot(x, y) < 0.18) { x = 0; y = 0; }
    x += (this.digital.has('R') ? 1 : 0) - (this.digital.has('L') ? 1 : 0);
    y += (this.digital.has('D') ? 1 : 0) - (this.digital.has('U') ? 1 : 0);
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    return { x, y };
  }

  init(): void {
    this.initStick();
    this.initButtons();
    this.initKeyboard();
  }

  private initStick(): void {
    const zone = q('#jz');
    const base = q('#js');
    const knob = q('#kn');
    const move = (e: PointerEvent) => {
      const r = base.getBoundingClientRect();
      const lim = r.width * 0.22;
      let dx = e.clientX - (r.left + r.width / 2);
      let dy = e.clientY - (r.top + r.height / 2);
      const m = Math.hypot(dx, dy);
      if (m > lim) { dx *= lim / m; dy *= lim / m; }
      this.stickX = dx / lim;
      this.stickY = dy / lim;
      knob.style.transform = `translate(${dx}px,${dy}px)`;
    };
    zone.addEventListener('pointerdown', (e) => {
      if (this.stickPointer !== null) return;
      e.preventDefault();
      this.stickPointer = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      base.classList.add('on');
      move(e);
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.stickPointer) move(e);
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== this.stickPointer) return;
      this.stickPointer = null;
      this.stickX = 0;
      this.stickY = 0;
      base.classList.remove('on');
      knob.style.transform = '';
    };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);
  }

  private initButtons(): void {
    const dpad = document.querySelector<HTMLElement>('#dp');
    document.querySelectorAll<HTMLElement>('[data-k]').forEach((btn) => {
      const k = btn.dataset.k as string;
      const down = (e: Event) => {
        e.preventDefault();
        btn.classList.add('dn');
        if (navigator.vibrate) navigator.vibrate(8);
        if (DPAD.includes(k)) {
          this.digital.add(k);
          if (dpad) dpad.dataset.p = k;
        } else if (k === 'B') {
          this.runHeld.add('button');
        } else {
          this.emit(k);
        }
      };
      const up = () => {
        btn.classList.remove('dn');
        if (DPAD.includes(k)) {
          this.digital.delete(k);
          if (dpad) dpad.dataset.p = '';
        } else if (k === 'B') {
          this.runHeld.delete('button');
        }
      };
      btn.addEventListener('pointerdown', down);
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => btn.addEventListener(n, up));
    });
  }

  private initKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if ((e.target as HTMLElement | null)?.tagName === 'INPUT') return;
      const move = MOVE_KEYS[e.code];
      if (move) { this.digital.add(move); e.preventDefault(); return; }
      if (e.key === 'Shift') { this.runHeld.add('key'); return; }
      const action = ACTION_KEYS[e.code];
      if (action && !e.repeat) { e.preventDefault(); this.emit(action); }
    });
    window.addEventListener('keyup', (e) => {
      const move = MOVE_KEYS[e.code];
      if (move) this.digital.delete(move);
      if (e.key === 'Shift') this.runHeld.delete('key');
    });
    window.addEventListener('blur', () => {
      this.digital.clear();
      this.runHeld.clear();
    });
  }
}

export const input = new InputHub();
