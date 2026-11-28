/**
 * Generative duotone portraits. Each artist's slug seeds a figure (head, hair, shoulders, a
 * light direction) and a background motif; the figure's shading is screened in ink A, the
 * background and skin light in ink B, at classic riso screen angles. Deterministic: the same
 * artist always gets the same print.
 */
import { clamp01, hash, inkOf, noise2, rng, screen, smooth } from './halftone.ts';

interface Figure {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  tilt: number;
  light: [number, number, number];
  hair: number; // 0 crop, 1 halo, 2 long, 3 shaved
  hairLen: number;
  shX: number;
  motif: number; // 0 disc, 1 bands, 2 rings, 3 field
  motifX: number;
  motifY: number;
  motifR: number;
  bandAngle: number;
  glasses: boolean;
}

function figureFor(slug: string): Figure {
  const r = rng(hash(slug));
  const theta = r() * Math.PI * 2;
  const L: [number, number, number] = [Math.cos(theta) * 0.75, Math.sin(theta) * 0.55 - 0.25, 0.6];
  const n = Math.hypot(...L);
  return {
    cx: 0.5 + (r() - 0.5) * 0.14,
    cy: 0.4 + (r() - 0.5) * 0.06,
    rx: 0.165 + r() * 0.04,
    ry: 0.215 + r() * 0.035,
    tilt: (r() - 0.5) * 0.45,
    light: [L[0] / n, L[1] / n, L[2] / n],
    hair: Math.floor(r() * 4),
    hairLen: 0.3 + r() * 0.5,
    shX: (r() - 0.5) * 0.12,
    motif: Math.floor(r() * 4),
    motifX: 0.25 + r() * 0.5,
    motifY: 0.18 + r() * 0.35,
    motifR: 0.28 + r() * 0.2,
    bandAngle: (r() - 0.5) * 1.4,
    glasses: r() < 0.28,
  };
}

/** Returns [inkA density, inkB density] for a point in unit space (x ∈ 0..1, y ∈ 0..aspect). */
function fields(f: Figure, nz: (x: number, y: number) => number) {
  const cos = Math.cos(f.tilt);
  const sin = Math.sin(f.tilt);
  return (x: number, y: number): [number, number] => {
    // Head space, tilted.
    const dx = x - f.cx;
    const dy = y - f.cy;
    const hx = (dx * cos + dy * sin) / f.rx;
    const hy = (-dx * sin + dy * cos) / f.ry;
    const hr = hx * hx + hy * hy;

    // Shoulders and neck.
    const sx = (x - 0.5 - f.shX) / 0.5;
    const sy = (y - 1.16) / 0.34;
    const shoulder = sx * sx + sy * sy < 1;
    const neck = Math.abs(dx - f.shX * 0.3) < f.rx * 0.48 && y > f.cy + f.ry * 0.6 && y < 1.0;

    // Hair.
    const nh = nz(x * 9, y * 9);
    let hair = false;
    if (f.hair === 1) {
      const ax = (x - f.cx) / (f.rx * 1.75);
      const ay = (y - f.cy + f.ry * 0.25) / (f.ry * 1.45);
      hair = ax * ax + ay * ay < 0.85 + nh * 0.3 && hy < 0.35;
    } else if (f.hair === 0) {
      hair = hr < 1.22 + nh * 0.18 && hy < -0.2 - nh * 0.25;
    } else if (f.hair === 2) {
      hair = (hr < 1.35 + nh * 0.2 && hy < -0.15) || (Math.abs(hx) > 0.82 && Math.abs(hx) < 1.35 && hy > -0.3 && hy < 0.6 + f.hairLen * 2.5);
    }

    let a = 0;
    let b = 0;

    if (hr < 1) {
      // Ellipsoid shading: the ink is the shadow side.
      const hz = Math.sqrt(1 - hr);
      const lum = hx * f.light[0] + hy * f.light[1] + hz * f.light[2];
      a = clamp01(0.88 - lum * 1.05) * 0.95;
      // Eye sockets and a soft mouth shadow.
      const ey = hy + 0.12;
      const eye = Math.min((hx - 0.36) ** 2 / 0.03 + ey ** 2 / 0.012, (hx + 0.36) ** 2 / 0.03 + ey ** 2 / 0.012);
      if (f.glasses) a = Math.max(a, eye < 1.6 ? 0.92 : 0, Math.abs(ey) < 0.03 && Math.abs(hx) < 0.5 ? 0.9 : 0);
      else a = Math.max(a, 0.62 * (1 - smooth(0.2, 1.3, eye)));
      const mouth = hx * hx / 0.07 + (hy - 0.5) ** 2 / 0.006;
      a = Math.max(a, 0.5 * (1 - smooth(0.4, 1.4, mouth)));
      const nose = Math.abs(hx - f.light[0] * -0.12) < 0.05 && hy > -0.05 && hy < 0.28;
      if (nose) a = Math.max(a, 0.45);
      b = 0.42;
    } else if (neck) {
      a = 0.72;
      b = 0.42;
    } else if (shoulder) {
      a = 0.55 + nz(x * 4, y * 4) * 0.35;
      b = 0.15;
    }
    if (hair) {
      a = Math.max(a, 0.92);
      b = Math.max(b, 0.25);
    }

    // Background motif in ink B (only behind the figure).
    if (a === 0) {
      const mx = x - f.motifX;
      const my = y - f.motifY;
      const md = Math.hypot(mx, my);
      switch (f.motif) {
        case 0:
          b = md < f.motifR ? 0.92 : 0.08;
          break;
        case 1: {
          const t = x * Math.cos(f.bandAngle) + y * Math.sin(f.bandAngle);
          b = Math.sin(t * 22) > 0.1 ? 0.8 : 0.05;
          break;
        }
        case 2:
          b = Math.sin(md * 46) > 0 ? 0.75 * (1 - smooth(0.2, 0.9, md)) + 0.05 : 0.05;
          break;
        default:
          b = clamp01(1.05 - y * 0.9) * 0.85;
      }
    }
    return [a, b];
  };
}

function draw(el: HTMLElement) {
  const slug = el.dataset.portrait!;
  const [ca, cb] = el.querySelectorAll('canvas');
  if (!ca || !cb) return;
  // Halftone dots are coarse by nature: 1.5x is visually identical to 3x and a fraction of the work.
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const cssW = el.clientWidth || ca.width;
  const w = Math.round(cssW * dpr);
  const h = Math.round(w * (ca.height / ca.width));
  const f = figureFor(slug);
  const field = fields(f, noise2(hash(slug) ^ 0x9e37));
  const unit = w;
  const cell = Math.max(3.2 * dpr, w / 58);

  // Sample the field once per plate cell and remember both plates' values on a shared lookup.
  const sampleA = (x: number, y: number) => field(x / unit, y / unit)[0];
  const sampleB = (x: number, y: number) => field(x / unit, y / unit)[1];

  const plate = (canvas: HTMLCanvasElement, ink: string, angle: number, sample: (x: number, y: number) => number) => {
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    screen(ctx, w, h, cell, angle, sample);
  };
  const inkA = inkOf(el, '--ink-a');
  const inkB = inkOf(el, '--ink-b');
  // One plate per task, like one pass through the drum: no single long task per portrait.
  plate(ca, inkA, 0.26, sampleA);
  setTimeout(() => {
    if (el.dataset.portrait !== slug) return; // a preview moved on to another artist meanwhile
    plate(cb, inkB, 1.31, sampleB);
    el.classList.add('is-printed');
  }, 0);
}

let io: IntersectionObserver | null = null;

/** Draw every portrait in `root` once it comes near the viewport. */
export function printPortraits(root: ParentNode = document) {
  const els = root.querySelectorAll<HTMLElement>('[data-portrait]:not(.is-printed)');
  if (!els.length) return;
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io!.unobserve(e.target);
        const el = e.target as HTMLElement;
        // Yield between portraits so a page of them never blocks input.
        const run = () => draw(el);
        if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 300 });
        else setTimeout(run, 0);
      }
    },
    { rootMargin: '300px 0px' },
  );
  els.forEach((el) => io!.observe(el));
}

/** Redraw a portrait immediately (e.g. into a preview whose slug just changed). */
export function printNow(el: HTMLElement) {
  el.classList.remove('is-printed');
  draw(el);
}
