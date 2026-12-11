/** The console shell (HTML around the game canvas): status bar, toast, control layout. */

export type Layout = 'symmetric' | 'right' | 'left';
export const LAYOUTS: Layout[] = ['symmetric', 'right', 'left'];

const LAYOUT_KEY = 'lt.layout';
const q = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;

let coins = 0;
let found = 0;
let total = 0;
let toastTimer = 0;

export function getLayout(): Layout {
  try {
    const v = localStorage.getItem(LAYOUT_KEY) as Layout | null;
    if (v && LAYOUTS.includes(v)) return v;
  } catch {
    /* storage unavailable */
  }
  return 'symmetric';
}

export function setLayout(l: Layout): void {
  q('#dev').dataset.layout = l;
  try {
    localStorage.setItem(LAYOUT_KEY, l);
  } catch {
    /* storage unavailable */
  }
}

function renderStats(): void {
  q('#st').innerHTML = `<span class="c1">¢ ${coins}</span><span>★ ${found}/${total}</span>`;
}

export function setCoins(n: number): void {
  coins = n;
  renderStats();
}

export function setCreatures(n: number, of: number): void {
  found = n;
  total = of;
  renderStats();
}

export function setLink(text: string): void {
  const el = q('#nst');
  el.textContent = text;
  el.dataset.s = /together/.test(text) ? 'ok' : /wait|connect/.test(text) ? 'wait' : /error|network/.test(text) ? 'bad' : '';
}

export function toast(msg: string): void {
  const el = q('#tt');
  el.textContent = msg;
  el.style.opacity = '1';
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.style.opacity = '0';
  }, 2400);
}

function tickClock(): void {
  const d = new Date();
  const h = d.getUTCHours();
  const p = (n: number) => String(n).padStart(2, '0');
  q('#clk').textContent = `${h >= 19 || h < 5 ? '☾' : '☀'} ${p(h)}:${p(d.getUTCMinutes())} UTC`;
}

export function initShell(): void {
  setLayout(getLayout());
  renderStats();
  tickClock();
  window.setInterval(tickClock, 15000);
}
