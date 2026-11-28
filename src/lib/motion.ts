/**
 * Motion policy and the ink-registration system.
 *
 * One input drives the whole page: scroll velocity (plus the cursor) becomes `--drift`,
 * `--stretch`, `--mx` and `--my` on :root. CSS turns those into misregistered ink plates and
 * stretched headlines; the values spring back to zero (back into register) when you stop.
 * With reduced motion or Still mode nothing is written and every plate sits in register.
 */

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set<() => void>();

export const motionAllowed = () => !reduced.matches && !('still' in root.dataset);
export const onMotionChange = (fn: () => void) => listeners.add(fn);
const notify = () => listeners.forEach((fn) => fn());
reduced.addEventListener('change', notify);

export function setStill(on: boolean) {
  if (on) root.dataset.still = '';
  else delete root.dataset.still;
  try {
    localStorage.setItem('pulse.still', on ? '1' : '0');
  } catch {
    /* storage unavailable: the choice lasts for this page */
  }
  notify();
}

/* ── Registration spring ──────────────────────────────────────────────── */

let drift = 0;
let driftV = 0;
let mx = 0;
let my = 0;
let tmx = 0;
let tmy = 0;
let lastY = scrollY;
let lastScrollT = performance.now();
let lastT = performance.now();
let raf = 0;
let written = '';

function write() {
  const s = `${drift.toFixed(2)}|${mx.toFixed(3)}|${my.toFixed(3)}`;
  if (s === written) return;
  written = s;
  root.style.setProperty('--drift', drift.toFixed(2));
  root.style.setProperty('--stretch', (Math.max(-34, Math.min(30, -Math.abs(drift) * 2.2 + drift * 0.4))).toFixed(1));
  root.style.setProperty('--mx', mx.toFixed(3));
  root.style.setProperty('--my', my.toFixed(3));
}

function reset() {
  drift = driftV = mx = my = tmx = tmy = 0;
  written = '';
  for (const p of ['--drift', '--stretch', '--mx', '--my']) root.style.removeProperty(p);
}

function step(t: number) {
  const dt = Math.min(0.05, (t - lastT) / 1000);
  lastT = t;
  // Critically-damped-ish spring back to register (~450 ms to settle).
  const k = 90;
  const c = 2 * Math.sqrt(k) * 0.82;
  driftV += (-k * drift - c * driftV) * dt;
  drift += driftV * dt;
  mx += (tmx - mx) * (1 - Math.exp(-dt / 0.18));
  my += (tmy - my) * (1 - Math.exp(-dt / 0.18));
  write();
  const moving = Math.abs(drift) > 0.03 || Math.abs(driftV) > 0.05 || Math.abs(tmx - mx) > 0.002 || Math.abs(tmy - my) > 0.002;
  raf = moving ? requestAnimationFrame(step) : 0;
}

function wake() {
  if (!raf) {
    lastT = performance.now();
    raf = requestAnimationFrame(step);
  }
}

export function startRegistration() {
  addEventListener(
    'scroll',
    () => {
      const now = performance.now();
      const dy = scrollY - lastY;
      const dt = Math.max(8, now - lastScrollT);
      lastY = scrollY;
      lastScrollT = now;
      if (!motionAllowed()) return;
      // Velocity (px/ms) kicks the spring; clamp so a scrollbar drag can't tear the plates off.
      const v = Math.max(-6, Math.min(6, dy / dt));
      driftV += v * 26;
      drift = Math.max(-16, Math.min(16, drift + v * 1.2));
      wake();
    },
    { passive: true },
  );

  if (matchMedia('(pointer: fine)').matches) {
    addEventListener(
      'pointermove',
      (e) => {
        if (!motionAllowed()) return;
        tmx = (e.clientX / innerWidth) * 2 - 1;
        tmy = (e.clientY / innerHeight) * 2 - 1;
        wake();
      },
      { passive: true },
    );
  }

  onMotionChange(() => {
    if (!motionAllowed()) {
      cancelAnimationFrame(raf);
      raf = 0;
      reset();
    }
  });
}

/* ── Ink cursor (enhancement, fine pointers only) ─────────────────────── */

export function startInkCursor() {
  if (!matchMedia('(pointer: fine)').matches) return;
  const dot = document.createElement('div');
  dot.className = 'inkdot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.append(dot);
  let x = 0;
  let y = 0;
  let px = 0;
  let py = 0;
  let r = 0;
  const loop = () => {
    px += (x - px) * 0.25;
    py += (y - py) * 0.25;
    dot.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    r = Math.abs(x - px) + Math.abs(y - py) > 0.3 ? requestAnimationFrame(loop) : 0;
  };
  addEventListener(
    'pointermove',
    (e) => {
      if (!motionAllowed() || e.pointerType !== 'mouse') {
        dot.classList.remove('is-on');
        return;
      }
      x = e.clientX;
      y = e.clientY;
      dot.classList.add('is-on');
      const t = e.target as Element | null;
      dot.classList.toggle('is-link', !!t?.closest('a, button, label, [role="tab"]'));
      if (!r) r = requestAnimationFrame(loop);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
}
