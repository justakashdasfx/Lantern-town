export type Tile = [number, number];

/** Shortest walkable route over the tile grid (4 directions). Returns tiles from start to goal, or null. */
export function findPath(
  blocked: (x: number, y: number) => boolean,
  w: number,
  h: number,
  start: Tile,
  goal: Tile,
): Tile[] | null {
  const idx = (x: number, y: number) => y * w + x;
  const prev = new Int32Array(w * h).fill(-2);
  const sx = Math.min(w - 1, Math.max(0, start[0]));
  const sy = Math.min(h - 1, Math.max(0, start[1]));
  const queue: number[] = [idx(sx, sy)];
  prev[queue[0]] = -1;
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    const cx = cur % w;
    const cy = Math.floor(cur / w);
    if (cx === goal[0] && cy === goal[1]) {
      const out: Tile[] = [];
      for (let n = cur; n !== -1; n = prev[n]) out.push([n % w, Math.floor(n / w)]);
      return out.reverse();
    }
    for (const [dx, dy] of steps) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ni = idx(nx, ny);
      if (prev[ni] !== -2) continue;
      if (blocked(nx, ny) && !(nx === goal[0] && ny === goal[1])) continue;
      prev[ni] = cur;
      queue.push(ni);
    }
  }
  return null;
}
