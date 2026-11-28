import '../styles/pages.css';
import { announce, boot } from '../main.ts';
import { ARTISTS, DAYS, STAGES, dayById, minutesFromNoon, stageById, type Artist, type DayId } from '../data/festival.ts';
import { favourites } from '../lib/favourites.ts';
import { motionAllowed } from '../lib/motion.ts';

boot();

const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
const panels = [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
const stageBoxes = [...document.querySelectorAll<HTMLInputElement>('input[name="stage"]')];
const mineBox = document.querySelector<HTMLInputElement>('[data-mine]')!;
const mineCount = document.querySelector<HTMLOutputElement>('[data-mine-count]');
const empty = document.querySelector<HTMLElement>('[data-tt-empty]')!;

let day: DayId = 'fri';

/* ── Tabs (roving tabindex, arrow keys, Home/End) ─────────────────────── */
function select(id: DayId, focus = false) {
  day = id;
  const run = () => {
    for (const t of tabs) {
      const on = t.dataset.day === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    }
    for (const p of panels) p.hidden = p.dataset.day !== id;
    document.body.dataset.day = id;
    refresh();
  };
  if (motionAllowed() && 'startViewTransition' in document && !focus) document.startViewTransition(run);
  else run();
  const url = new URL(location.href);
  url.searchParams.set('day', id);
  history.replaceState(null, '', url);
}

tabs.forEach((t, i) => {
  t.addEventListener('click', () => select(t.dataset.day as DayId));
  t.addEventListener('keydown', (e) => {
    const k = e.key;
    let j = -1;
    if (k === 'ArrowRight') j = (i + 1) % tabs.length;
    else if (k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
    else if (k === 'Home') j = 0;
    else if (k === 'End') j = tabs.length - 1;
    if (j < 0) return;
    e.preventDefault();
    select(tabs[j].dataset.day as DayId, true);
  });
});

/* ── Filters, clashes, visibility ─────────────────────────────────────── */
const overlaps = (a: Artist, b: Artist) =>
  minutesFromNoon(a.start) < minutesFromNoon(b.end) && minutesFromNoon(b.start) < minutesFromNoon(a.end);

function clashes(): Set<string> {
  const mine = ARTISTS.filter((a) => favourites.has(a.slug));
  const out = new Set<string>();
  for (const a of mine) for (const b of mine) if (a !== b && a.day === b.day && overlaps(a, b)) out.add(a.slug);
  return out;
}

function refresh() {
  const on = new Set(stageBoxes.filter((b) => b.checked).map((b) => b.value));
  const onlyMine = mineBox.checked;
  const clash = clashes();
  const order = STAGES.filter((s) => on.has(s.id)).map((s) => s.id);

  for (const p of panels) {
    const grid = p.querySelector<HTMLElement>('.tt__grid')!;
    grid.style.setProperty('--rows', String(Math.max(1, order.length)));
    for (const lab of p.querySelectorAll<HTMLElement>('.tt__stage')) {
      const r = order.indexOf(lab.dataset.stage as never);
      lab.hidden = r < 0;
      if (r >= 0) lab.style.setProperty('--row', String(r + 2));
    }
    let shown = 0;
    for (const li of p.querySelectorAll<HTMLElement>('.set')) {
      const slug = li.dataset.slug!;
      const mine = favourites.has(slug);
      const r = order.indexOf(li.dataset.stage as never);
      const visible = r >= 0 && (!onlyMine || mine);
      li.hidden = !visible;
      if (visible) {
        li.style.setProperty('--row', String(r + 2));
        shown++;
      }
      li.classList.toggle('is-mine', mine);
      li.classList.toggle('is-clash', clash.has(slug));
      li.querySelector<HTMLElement>('.set__clash')!.hidden = !clash.has(slug);
    }
    if (p.dataset.day === day) empty.hidden = shown > 0;
  }
  if (mineCount) mineCount.value = String(favourites.all().size);
  renderMine(clash);
}

/* ── My schedule list ─────────────────────────────────────────────────── */
const list = document.querySelector<HTMLOListElement>('[data-mine-list]')!;
const emptyMine = document.querySelector<HTMLElement>('[data-mine-empty]')!;
const clearBtn = document.querySelector<HTMLButtonElement>('[data-mine-clear]')!;
const base = import.meta.env.BASE_URL;
let undo: Set<string> | null = null;
// Reuse the star icon the server rendered, instead of building SVG from a string.
const starIcon = document.querySelector('.star__icon')!.cloneNode(true) as SVGElement;

/** Where focus should land after a re-render that may remove the focused star. */
function keepFocus(render: () => void) {
  const active = document.activeElement as HTMLElement | null;
  const slug = active?.dataset.star;
  const inMine = !!active?.closest('[data-mine-list]');
  const inGrid = !!active?.closest('.tt__sets');
  render();
  if (!slug || document.activeElement !== document.body) return;
  if (inMine) {
    const stars = [...list.querySelectorAll<HTMLButtonElement>('[data-star]')];
    const target = stars[0] ?? (clearBtn.hidden ? null : clearBtn) ?? document.querySelector<HTMLElement>('#mine-h');
    target?.focus();
  } else if (inGrid) {
    mineBox.focus();
  }
}

function renderMine(clash: Set<string>) {
  const dayOrder = DAYS.map((d) => d.id);
  const mine = ARTISTS.filter((a) => favourites.has(a.slug)).sort(
    (a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day) || minutesFromNoon(a.start) - minutesFromNoon(b.start),
  );
  emptyMine.hidden = mine.length > 0;
  clearBtn.hidden = mine.length === 0 && !undo;
  if (undo && mine.length === 0) clearBtn.textContent = 'Undo clear';
  else clearBtn.textContent = 'Clear all stars';
  list.replaceChildren(
    ...mine.map((a) => {
      const li = document.createElement('li');
      li.dataset.day = a.day;
      const when = document.createElement('span');
      when.className = 'mine__when';
      when.textContent = `${dayById(a.day).short} ${a.start}–${a.end}`;
      const name = document.createElement('a');
      name.className = 'mine__name';
      name.href = `${base}artist/${a.slug}/`;
      name.textContent = a.name;
      const stage = document.createElement('span');
      stage.className = 'mine__stage';
      stage.textContent = stageById(a.stage).name;
      if (clash.has(a.slug)) {
        const c = document.createElement('span');
        c.className = 'mine__clash';
        c.textContent = ' · clashes';
        stage.append(c);
      }
      const star = document.createElement('button');
      star.type = 'button';
      star.className = 'star';
      star.dataset.star = a.slug;
      star.setAttribute('aria-pressed', 'true');
      const sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = `Add ${a.name} to my schedule`;
      star.append(starIcon.cloneNode(true), sr);
      li.append(when, name, stage, star);
      return li;
    }),
  );
}

clearBtn.addEventListener('click', () => {
  if (undo && favourites.all().size === 0) {
    const restore = undo;
    undo = null;
    for (const s of restore) favourites.toggle(s);
    announce(`Restored ${restore.size} stars.`);
    return;
  }
  undo = favourites.all();
  favourites.clear();
  announce(`Cleared ${undo.size} stars. Press Undo clear to bring them back.`);
  clearBtn.focus();
});

// Hide the "to 06:00" tab once the grid is scrolled to its last hour (or fits without scrolling).
for (const p of panels) {
  const sc = p.querySelector<HTMLElement>('.tt__scroller')!;
  const edge = () => p.toggleAttribute('data-end', sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4);
  sc.addEventListener('scroll', edge, { passive: true });
  new ResizeObserver(edge).observe(sc);
}

for (const b of stageBoxes) b.addEventListener('change', refresh);
mineBox.addEventListener('change', refresh);
favourites.subscribe(() => keepFocus(refresh));

const want = new URLSearchParams(location.search).get('day');
const first = (want && ['fri', 'sat', 'sun'].includes(want) ? want : 'fri') as DayId;
day = first;
for (const t of tabs) {
  const on = t.dataset.day === first;
  t.setAttribute('aria-selected', String(on));
  t.tabIndex = on ? 0 : -1;
}
for (const p of panels) p.hidden = p.dataset.day !== first;
document.body.dataset.day = first;
refresh();
