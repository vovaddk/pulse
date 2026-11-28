/** Shared boot for every page: styles, the audio deck, Still mode, stars and the ink system. */
import './styles/base.css';
import './styles/components.css';
import './styles/transitions.css';
import { engine, type EngineState } from './audio/engine.ts';
import { favourites } from './lib/favourites.ts';
import { motionAllowed, onMotionChange, setStill, startInkCursor, startRegistration } from './lib/motion.ts';
import { printPortraits } from './visual/portrait.ts';
import { ARTISTS } from './data/festival.ts';

const root = document.documentElement;
const announcer = document.querySelector<HTMLElement>('[data-announce]');
export const announce = (msg: string) => {
  if (!announcer) return;
  announcer.textContent = '';
  requestAnimationFrame(() => (announcer.textContent = msg));
};

/* ── Audio deck ───────────────────────────────────────────────────────── */
function wireDeck() {
  const plays = document.querySelectorAll<HTMLButtonElement>('[data-play]');
  const mutes = document.querySelectorAll<HTMLButtonElement>('[data-mute]');
  const meter = document.querySelector<HTMLCanvasElement>('.deck__meter');

  const render = (s: EngineState) => {
    root.dataset.audio = s;
    for (const b of plays) {
      const label = b.querySelector('[data-play-label]');
      if (label) label.textContent = s === 'idle' ? 'Play the loop' : 'Stop the loop';
    }
    for (const m of mutes) {
      m.hidden = s === 'idle';
      m.setAttribute('aria-pressed', String(s === 'muted'));
    }
  };

  for (const b of plays) {
    b.addEventListener('click', async () => {
      if (engine.state === 'idle') {
        try {
          await engine.play();
          announce('The loop is playing. Use Mute or Stop the loop to silence it.');
        } catch {
          announce('Sound could not start in this browser. The rest of the site works as usual.');
        }
      } else {
        await engine.stop();
        announce('The loop has stopped.');
      }
    });
  }
  for (const m of mutes) {
    m.addEventListener('click', () => {
      if (engine.state === 'muted') engine.unmute();
      else engine.mute();
      announce(engine.state === 'muted' ? 'Muted. The visuals keep listening.' : 'Sound on.');
    });
  }
  engine.addEventListener('state', (e) => render((e as CustomEvent<EngineState>).detail));
  render('idle');

  // A five-bar level meter inside the play button.
  if (meter) {
    const ctx = meter.getContext('2d')!;
    const ink = getComputedStyle(meter).getPropertyValue('--ink-b').trim() || '#ffe800';
    const levels = new Float32Array(5);
    let raf = 0;
    const draw = () => {
      const spec = engine.spectrum();
      ctx.clearRect(0, 0, meter.width, meter.height);
      ctx.fillStyle = ink;
      for (let i = 0; i < 5; i++) {
        const v = spec ? spec[[1, 4, 10, 24, 60][i]] / 255 : [0.35, 0.7, 0.5, 0.85, 0.4][i];
        levels[i] += (v - levels[i]) * (v > levels[i] ? 0.5 : 0.12);
        const bh = Math.max(2, levels[i] * meter.height);
        ctx.fillRect(i * 9, meter.height - bh, 6, bh);
      }
      raf = engine.state === 'idle' ? 0 : requestAnimationFrame(draw);
    };
    engine.addEventListener('state', () => {
      if (!raf) raf = requestAnimationFrame(draw);
    });
    draw();
  }
}

/* ── Still mode ───────────────────────────────────────────────────────── */
function wireStill() {
  const btn = document.querySelector<HTMLButtonElement>('button[data-still]');
  if (!btn) return;
  const sync = () => btn.setAttribute('aria-pressed', String('still' in root.dataset));
  btn.addEventListener('click', () => {
    setStill(!('still' in root.dataset));
    announce('still' in root.dataset ? 'Still mode on: everything stops moving.' : 'Still mode off.');
  });
  onMotionChange(sync);
  sync();
}

/* ── Stars: any [data-star] button toggles an artist in My schedule ───── */
const nameOf = (slug: string) => ARTISTS.find((a) => a.slug === slug)?.name ?? slug;

function syncStars() {
  const all = favourites.all();
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-star]')) {
    const on = all.has(b.dataset.star!);
    const label = b.querySelector('[data-star-label]');
    if (label) {
      // A text button says its state in words, so it must not also be a toggle.
      label.textContent = on ? 'Remove from my schedule' : 'Add to my schedule';
      b.toggleAttribute('data-on', on);
    } else {
      b.setAttribute('aria-pressed', String(on));
    }
  }
  const count = all.size;
  for (const el of document.querySelectorAll<HTMLElement>('[data-nav-count]')) {
    el.hidden = count === 0;
    el.textContent = String(count);
    el.setAttribute('aria-label', `${count} in my schedule`);
  }
}

function wireStars() {
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-star]');
    if (!b) return;
    const slug = b.dataset.star!;
    const on = favourites.toggle(slug);
    announce(`${nameOf(slug)} ${on ? 'added to' : 'removed from'} my schedule.`);
  });
  favourites.subscribe(syncStars);
  syncStars();
}

export function boot() {
  wireDeck();
  wireStill();
  wireStars();
  printPortraits();
  startRegistration();
  if (motionAllowed()) startInkCursor();
}
