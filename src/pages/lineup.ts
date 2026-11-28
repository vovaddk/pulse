import '../styles/pages.css';
import { boot, announce } from '../main.ts';
import { artistBySlug, dayById, stageById, type DayId } from '../data/festival.ts';
import { motionAllowed } from '../lib/motion.ts';
import { printNow } from '../visual/portrait.ts';

boot();

/* ── Day filter: re-inks the whole page in that day's colours ─────────── */
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
const sections = document.querySelectorAll<HTMLElement>('.poster__day');
const cards = document.querySelectorAll<HTMLElement>('.card');

function apply(filter: string) {
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.filter === filter));
  for (const s of sections) s.hidden = filter !== 'all' && s.dataset.day !== filter;
  for (const c of cards) c.hidden = filter !== 'all' && c.dataset.day !== filter;
  document.body.dataset.day = filter === 'all' ? 'fri' : filter;
  const url = new URL(location.href);
  if (filter === 'all') url.searchParams.delete('day');
  else url.searchParams.set('day', filter);
  history.replaceState(null, '', url);
}

for (const b of buttons) {
  b.addEventListener('click', () => {
    const f = b.dataset.filter!;
    const run = () => apply(f);
    if (motionAllowed() && 'startViewTransition' in document) document.startViewTransition(run);
    else run();
    // Count from the data: inside a view transition the DOM updates a frame later.
    const shown = [...cards].filter((c) => f === 'all' || c.dataset.day === f).length;
    announce(f === 'all' ? `Showing all ${shown} acts.` : `Showing ${shown} acts on ${dayById(f as DayId).name}.`);
  });
}
const initial = new URLSearchParams(location.search).get('day');
if (initial && ['fri', 'sat', 'sun'].includes(initial)) apply(initial);

/* ── The print that follows a hovered or focused name ─────────────────── */
const preview = document.querySelector<HTMLElement>('[data-preview-card]');
const print = preview?.querySelector<HTMLElement>('.portrait');
const cap = preview?.querySelector<HTMLElement>('[data-preview-cap]');
const fine = matchMedia('(pointer: fine)').matches;

if (preview && print && cap) {
  let current = '';
  let x = 0;
  let y = 0;
  let raf = 0;
  const place = () => {
    raf = 0;
    const w = preview.offsetWidth;
    const h = preview.offsetHeight;
    // Sit above and to the right of the pointer so the name itself stays readable.
    const px = Math.min(Math.max(12, x + 24), innerWidth - w - 12);
    const above = y - h - 28;
    const py = above > 80 ? above : Math.min(y + 36, innerHeight - h - 12);
    preview.style.translate = `${px}px ${py}px`;
  };
  const show = (slug: string) => {
    const a = artistBySlug(slug);
    if (!a) return;
    if (slug !== current) {
      current = slug;
      print.dataset.portrait = slug;
      print.dataset.day = a.day;
      preview.dataset.day = a.day;
      printNow(print);
      cap.textContent = `${dayById(a.day).short} · ${stageById(a.stage).name} · ${a.start}`;
    }
    preview.classList.add('is-on');
    if (!raf) raf = requestAnimationFrame(place);
  };
  const hide = () => preview.classList.remove('is-on');

  const poster = document.querySelector('[data-poster]')!;
  if (fine) {
    poster.addEventListener('pointerover', (e) => {
      const link = (e.target as Element).closest<HTMLElement>('[data-preview]');
      if (!link) return;
      x = (e as PointerEvent).clientX;
      y = (e as PointerEvent).clientY;
      show(link.dataset.preview!);
    });
    poster.addEventListener('pointermove', (e) => {
      x = (e as PointerEvent).clientX;
      y = (e as PointerEvent).clientY;
      if (preview.classList.contains('is-on') && !raf) raf = requestAnimationFrame(place);
    });
    poster.addEventListener('pointerout', (e) => {
      const to = (e as PointerEvent).relatedTarget as Element | null;
      if (!to?.closest('[data-preview]')) hide();
    });
  }
  // Keyboard: the print sits beside the focused name.
  poster.addEventListener('focusin', (e) => {
    const link = (e.target as Element).closest<HTMLElement>('[data-preview]');
    if (!link) return;
    const r = link.getBoundingClientRect();
    x = r.right;
    y = r.top + r.height / 2;
    show(link.dataset.preview!);
  });
  poster.addEventListener('focusout', hide);
  addEventListener('scroll', hide, { passive: true });
}
