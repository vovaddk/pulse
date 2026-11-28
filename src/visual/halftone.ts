/** Shared halftone helpers: a seeded PRNG, value noise and a rotated dot screen. */

export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 2D value noise in [0, 1]. */
export function noise2(seed: number) {
  const r = rng(seed);
  const perm = new Uint8Array(512);
  const vals = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    perm[i] = i;
    vals[i] = r();
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const v = (x: number, y: number) => vals[perm[(perm[x & 255] + y) & 511]];
  const s = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = s(x - xi);
    const yf = s(y - yi);
    const a = v(xi, yi) + (v(xi + 1, yi) - v(xi, yi)) * xf;
    const b = v(xi, yi + 1) + (v(xi + 1, yi + 1) - v(xi, yi + 1)) * xf;
    return a + (b - a) * yf;
  };
}

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/**
 * Fill a dot screen: walks a grid rotated by `angle`, asks `density(x, y)` (0–1) at each cell
 * centre and draws a dot whose area is proportional to it, exactly like an AM halftone.
 */
export function screen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cell: number,
  angle: number,
  density: (x: number, y: number) => number,
  max = 0.56,
) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const cx = w / 2;
  const cy = h / 2;
  const reach = Math.hypot(w, h) / 2 + cell;
  ctx.beginPath();
  for (let gy = -reach; gy <= reach; gy += cell) {
    for (let gx = -reach; gx <= reach; gx += cell) {
      const x = cx + gx * cos - gy * sin;
      const y = cy + gx * sin + gy * cos;
      if (x < -cell || y < -cell || x > w + cell || y > h + cell) continue;
      const d = density(x, y);
      if (d <= 0.015) continue;
      const r = cell * max * Math.sqrt(d > 1 ? 1 : d) * 1.12;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
  }
  ctx.fill();
}

/** Resolve an ink custom property to a colour string for canvas. */
export function inkOf(el: Element, name: '--ink-a' | '--ink-b' | '--ink-ab'): string {
  return getComputedStyle(el).getPropertyValue(name).trim() || '#1a1a1a';
}
