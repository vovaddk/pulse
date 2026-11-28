/**
 * The audio-reactive halftone sun. Two ink plates screened at riso angles:
 *  - plate A: a disc whose radius follows the bass, with a ring of denser dots rolling outward
 *    from the centre on every kick (a travelling wave, never a flash);
 *  - plate B: a wider halo that leans with the mids and is slightly out of register.
 *
 * Photosensitivity: colours never change, only dot sizes, and every band is smoothed with a
 * slow release, so the strongest periodic change is the kick at 126 BPM (2.1 Hz), below the
 * WCAG 2.3.1 limit of three flashes per second.
 */
import { engine } from '../audio/engine.ts';
import { motionAllowed, onMotionChange } from '../lib/motion.ts';
import { inkOf, screen, smooth } from './halftone.ts';

interface Bands {
  bass: number;
  mid: number;
  high: number;
}

const env = (cur: number, target: number, dt: number, attack: number, release: number) => {
  const tau = target > cur ? attack : release;
  return cur + (target - cur) * (1 - Math.exp(-dt / tau));
};

function readBands(spec: Uint8Array | null): Bands {
  if (!spec) return { bass: 0, mid: 0, high: 0 };
  const avg = (a: number, b: number) => {
    let s = 0;
    for (let i = a; i < b; i++) s += spec[i];
    return s / ((b - a) * 255);
  };
  // 256 bins of ~94 Hz at 48 kHz: 0–2 bass, 3–20 mids, 40–120 highs.
  return { bass: avg(0, 3), mid: avg(3, 21), high: avg(40, 120) };
}

export function mountSun(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let w = 0;
  let h = 0;
  let visible = false;
  let raf = 0;
  let last = performance.now();
  const b: Bands = { bass: 0, mid: 0, high: 0 };
  let inkA = inkOf(canvas, '--ink-a');
  let inkB = inkOf(canvas, '--ink-b');

  const resize = () => {
    // Halftone dots don't need retina density; 1.5x keeps each frame cheap on phones.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    canvas.width = w;
    canvas.height = h;
    inkA = inkOf(canvas, '--ink-a');
    inkB = inkOf(canvas, '--ink-b');
  };

  const render = (t: number) => {
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    const live = engine.state !== 'idle';
    const calm = !motionAllowed();
    const target = readBands(engine.spectrum());
    // Calm mode keeps the response but slows it right down.
    const k = calm ? 4 : 1;
    b.bass = env(b.bass, target.bass, dt, 0.06 * k, 0.32 * k);
    b.mid = env(b.mid, target.mid, dt, 0.12 * k, 0.5 * k);
    b.high = env(b.high, target.high, dt, 0.1 * k, 0.4 * k);

    // Idle: a slow breath (only when motion is allowed); otherwise a still print.
    const breath = live || calm ? 0 : (Math.sin(t / 2400) + 1) * 0.5;
    const bass = live ? b.bass : 0.38 + breath * 0.08;
    const mid = live ? b.mid : 0.3;

    // Ripple from the most recent kick, as a ring travelling outward over ~0.9 s.
    const age = live && !calm ? engine.audioTime - engine.lastKick : 9;
    const ripR = age >= 0 && age < 0.95 ? age / 0.95 : -1;

    const cell = Math.max(5, w / 44);
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) * 0.5;
    const discR = 0.48 + bass * 0.32;
    const lean = (mid - 0.3) * 0.08;

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = inkA;
    screen(ctx, w, h, cell, 0.26, (x, y) => {
      const r = Math.hypot(x - cx, y - cy) / R;
      let d = 1 - smooth(discR - 0.14, discR, r);
      d *= 0.55 + 0.45 * (1 - r);
      if (ripR > 0) d += 0.55 * (1 - ripR) * (1 - smooth(0, 0.07, Math.abs(r - ripR * 0.98)));
      return d;
    });
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = inkB;
    const ox = cx + R * (0.05 + lean);
    const oy = cy - R * 0.04;
    screen(ctx, w, h, cell * 1.05, 1.31, (x, y) => {
      const r = Math.hypot(x - ox, y - oy) / R;
      const halo = 1 - smooth(0.62 + mid * 0.3, 0.98, r);
      const core = 0.35 + b.high * 0.6;
      return halo * (r < 0.5 ? core : 0.85 - r * 0.4);
    });

    const keep = visible && !document.hidden && (live || (settled && !calm && motionAllowed()));
    if (!keep) raf = 0;
    else if (live) raf = requestAnimationFrame(render);
    // Idle breathing is a slow sine: 12 frames a second is plenty and leaves the main thread free.
    else raf = window.setTimeout(() => requestAnimationFrame(render), 80) as unknown as number;
  };

  const kick = () => {
    if (!raf && visible) {
      last = performance.now();
      raf = requestAnimationFrame(render);
    }
  };

  // The first print happens on the first layout; the slow idle breath only starts once the page
  // has loaded and the browser is idle, so it never competes with loading.
  let settled = false;
  const settle = () => {
    const go = () => {
      settled = true;
      kick();
    };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 3000 });
    else setTimeout(go, 1500);
  };
  if (document.readyState === 'complete') settle();
  else addEventListener('load', settle, { once: true });

  new ResizeObserver(() => {
    resize();
    if (!raf) render(performance.now());
    canvas.classList.add('is-live');
  }).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) kick();
  }).observe(canvas);
  engine.addEventListener('state', () => kick());
  onMotionChange(() => kick());
  document.addEventListener('visibilitychange', () => !document.hidden && kick());

}
