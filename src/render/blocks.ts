/**
 * Build-time HTML renderers. Pure string functions over the festival data: they run in the
 * Vite plugin (Node) and never in the browser, so every page ships its content in the HTML.
 */
import {
  ARTISTS,
  DAYS,
  FESTIVAL,
  GRID_HOURS,
  STAGES,
  dayById,
  minutesFromNoon,
  stageById,
  type Artist,
  type DayId,
} from '../data/festival.ts';

export const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** Overprinted text: a readable key plate plus two misregistered, aria-hidden colour plates. */
export function op(text: string, cls = ''): string {
  const t = esc(text);
  return `<span class="op ${cls}"><span class="op__a" aria-hidden="true">${t}</span><span class="op__b" aria-hidden="true">${t}</span><span class="op__k">${t}</span></span>`;
}

const STAR = `<svg class="star__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1.8l2.2 6.9h7.2l-5.8 4.3 2.2 6.9L12 15.6l-5.8 4.3L8.4 13 2.6 8.7h7.2z"/></svg>`;

export const starButton = (a: Artist) =>
  `<button type="button" class="star" data-star="${a.slug}" aria-pressed="false">${STAR}<span class="sr-only">Add ${esc(a.name)} to my schedule</span></button>`;

/** Two stacked canvases, one per ink plate, so the plates can drift out of register in CSS. */
export const portrait = (a: Artist, cls = '', w = 360, h = 450) =>
  `<span class="portrait ${cls}" data-portrait="${a.slug}" data-day="${a.day}" role="img" aria-label="Generative halftone portrait of ${esc(a.name)}" style="aspect-ratio:${w}/${h}"><canvas class="portrait__a" width="${w}" height="${h}"></canvas><canvas class="portrait__b" width="${w}" height="${h}"></canvas></span>`;

const artistHref = (a: Artist, base: string) => `${base}artist/${a.slug}/`;
const byStart = (x: Artist, y: Artist) => minutesFromNoon(x.start) - minutesFromNoon(y.start);
const tierRank = { headliner: 0, feature: 1, support: 2 } as const;
const billing = (x: Artist, y: Artist) =>
  tierRank[x.tier] - tierRank[y.tier] || Number(y.stage === 'foundry') - Number(x.stage === 'foundry') || byStart(y, x);
const forDay = (d: DayId) => ARTISTS.filter((a) => a.day === d);

/* ── Home ─────────────────────────────────────────────────────────────── */

function homeHeadliners(base: string) {
  const heads = ARTISTS.filter((a) => a.tier === 'headliner');
  const order = ['nova-kairo', 'the-glassworks', 'mira-okonkwo-lind', 'velvet-static', 'ossian-drae', 'halcyon-field'];
  heads.sort((x, y) => order.indexOf(x.slug) - order.indexOf(y.slug));
  const big = heads.slice(0, 4);
  const small = heads.slice(4);
  return `<ol class="bill" aria-label="Headliners">
${big.map((a, i) => `<li class="bill__row bill__row--${i + 1}" data-day="${a.day}"><a href="${artistHref(a, base)}">${op(a.name, i === 0 || i === 3 ? 'op--black' : '')}</a><span class="bill__when">${dayById(a.day).short} · ${stageById(a.stage).name}</span></li>`).join('\n')}
<li class="bill__rest">${small.map((a) => `<a href="${artistHref(a, base)}">${esc(a.name)}</a>`).join('<span class="bill__plus" aria-hidden="true">+</span>')}<a href="${base}lineup/">30 more acts</a></li>
</ol>`;
}

function tape(extra = '') {
  const names = [...ARTISTS].sort(billing).slice(0, 18).map((a) => esc(a.name));
  const run = names.map((n) => `<span>${n}</span><svg class="tape__star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.2 6.9h7.2l-5.8 4.3 2.2 6.9L12 15.6l-5.8 4.3L8.4 13 2.6 8.7h7.2z"/></svg>`).join('');
  return `<div class="tape ${extra}" aria-hidden="true"><div class="tape__track"><div class="tape__run">${run}</div><div class="tape__run">${run}</div></div></div>`;
}

function homeDays(base: string) {
  return DAYS.map((d, i) => {
    const acts = forDay(d.id).sort(billing);
    const head = acts.find((a) => a.stage === 'foundry' && a.tier === 'headliner') ?? acts[0];
    // Everyone else that day, in running order, set as a bill whose type size follows billing.
    const rest = acts.filter((a) => a !== head).sort(byStart);
    return `<article class="dayflyer" data-day="${d.id}" style="--i:${i}" aria-labelledby="day-${d.id}">
  <div class="dayflyer__sheet">
    <header class="dayflyer__head">
      <h3 id="day-${d.id}" class="dayflyer__title">${op(d.short, 'stretch')}<span class="sr-only"> — ${d.name} ${d.date}</span></h3>
      <p class="dayflyer__date"><span>${d.name}</span><span>${d.date} 2027</span><span>Wristband: ${d.colour}</span></p>
    </header>
    <p class="dayflyer__tag">${esc(d.tagline)}</p>
    <div class="dayflyer__body">
      <a class="dayflyer__head-act" href="${artistHref(head, base)}">
        ${portrait(head, 'dayflyer__portrait', 300, 360)}
        <span class="dayflyer__name">${esc(head.name)}</span>
        <span class="dayflyer__slot">${stageById(head.stage).name} · ${head.start}–${head.end}</span>
      </a>
      <ul class="dayflyer__list">
        ${rest.map((a) => `<li class="dayflyer__act dayflyer__act--${a.tier}"><a href="${artistHref(a, base)}"><span class="dayflyer__actname">${a.tier === 'support' ? esc(a.name) : op(a.name)}</span><span class="dayflyer__when">${stageById(a.stage).name} · ${a.start}</span></a></li>`).join('\n        ')}
      </ul>
    </div>
    <a class="btn btn--ink dayflyer__cta" href="${base}schedule/?day=${d.id}"><span>${d.name} timetable</span></a>
  </div>
</article>`;
  }).join('\n');
}

function homeStages() {
  const span = GRID_HOURS * 60;
  const pct = (hhmm: string) => ((minutesFromNoon(hhmm) / span) * 100).toFixed(2);
  const ticks = Array.from({ length: GRID_HOURS / 3 + 1 }, (_, k) => {
    const h = (12 + k * 3) % 24;
    return `<span style="--at:${((k * 3) / GRID_HOURS) * 100}%">${String(h).padStart(2, '0')}:00</span>`;
  }).join('');
  const rows = STAGES.map((s) => {
    const [open, close] = s.hours.split('\u2014');
    return `<li class="stage" data-stage="${s.id}" style="--c0:${pct(open)}%;--c1:${pct(close)}%">
  <span class="stage__code" aria-hidden="true">${op(s.code)}</span>
  <div class="stage__text">
    <h3 class="stage__name">${esc(s.name)}</h3>
    <p class="stage__time">${s.hours}</p>
    <p class="stage__blurb">${esc(s.blurb)}</p>
  </div>
  <div class="stage__track"><span class="stage__bar"><span class="stage__hours">Open ${s.hours}</span></span></div>
</li>`;
  }).join('\n');
  return `<li class="stages__axis" aria-hidden="true"><span></span><span></span><span class="stages__ticks">${ticks}</span></li>
${rows}`;
}

/* ── Line-up ──────────────────────────────────────────────────────────── */

function lineupPoster(base: string) {
  return DAYS.map((d) => {
    const acts = forDay(d.id).sort(billing);
    return `<section class="poster__day" data-day="${d.id}" aria-labelledby="pd-${d.id}">
  <h2 id="pd-${d.id}" class="poster__dayname"><span>${d.name}</span> <span>${d.date}</span></h2>
  <ul class="poster__names">
    ${acts.map((a) => `<li class="poster__name poster__name--${a.tier}"><a href="${artistHref(a, base)}" data-preview="${a.slug}">${op(a.name)}</a></li>`).join('\n    ')}
  </ul>
</section>`;
  }).join('\n');
}

function lineupIndex(base: string) {
  const all = [...ARTISTS].sort((x, y) => x.name.localeCompare(y.name, 'en', { sensitivity: 'base' }));
  return all.map((a) => {
    const d = dayById(a.day);
    return `<li class="card" data-day="${a.day}">
  <a class="card__link" href="${artistHref(a, base)}">
    ${portrait(a, 'card__portrait', 240, 300)}
    <span class="card__name">${esc(a.name)}</span>
  </a>
  <dl class="label">
    <div><dt>Day</dt><dd>${d.short}</dd></div>
    <div><dt>Stage</dt><dd>${stageById(a.stage).name}</dd></div>
    <div><dt>Time</dt><dd>${a.start}</dd></div>
  </dl>
  ${starButton(a)}
</li>`;
  }).join('\n');
}

/* ── Schedule ─────────────────────────────────────────────────────────── */

function schedule(base: string) {
  const tabs = DAYS.map((d, i) =>
    `<button type="button" role="tab" id="tab-${d.id}" aria-controls="panel-${d.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-day="${d.id}" class="daytab"><span class="daytab__short">${d.short}</span><span class="daytab__date">${d.date}</span></button>`,
  ).join('');

  const hours = Array.from({ length: GRID_HOURS }, (_, h) => {
    const hh = String((12 + h) % 24).padStart(2, '0');
    return `<span class="tt__hour" style="--c:${h * 4 + 2}">${hh}:00</span>`;
  }).join('');

  const panels = DAYS.map((d, i) => {
    const sets = forDay(d.id).sort((x, y) => byStart(x, y) || x.stage.localeCompare(y.stage));
    const labels = STAGES.map((s, r) => `<span class="tt__stage" data-stage="${s.id}" style="--row:${r + 2}"><b>${s.code}</b>${esc(s.name)}</span>`).join('');
    const items = sets.map((a) => {
      const c0 = minutesFromNoon(a.start) / 15 + 2;
      const c1 = minutesFromNoon(a.end) / 15 + 2;
      const row = STAGES.findIndex((s) => s.id === a.stage) + 2;
      return `<li class="set set--${a.tier}" data-stage="${a.stage}" data-slug="${a.slug}" data-start="${minutesFromNoon(a.start)}" data-end="${minutesFromNoon(a.end)}" style="--row:${row};--c0:${c0};--c1:${c1}">
  <a class="set__name" href="${artistHref(a, base)}">${esc(a.name)}</a>
  <span class="set__meta"><span class="set__time"><time>${a.start}</time>–<time>${a.end}</time></span><span class="set__stage">${stageById(a.stage).name}</span></span>
  <span class="set__clash" hidden>Clash</span>
  ${starButton(a)}
</li>`;
    }).join('\n');
    return `<div class="tt__panel" role="tabpanel" id="panel-${d.id}" aria-labelledby="tab-${d.id}" data-day="${d.id}"${i === 0 ? '' : ' hidden'}>
  <h2 class="sr-only">${d.name} ${d.date}</h2>
  <div class="tt__more" aria-hidden="true"><span>to 06:00 →</span></div>
  <div class="tt__scroller" tabindex="0" role="region" aria-label="${d.name} timetable, scrolls sideways to 06:00">
    <div class="tt__grid">
      <div class="tt__ruler" aria-hidden="true">${hours}</div>
      <div class="tt__labels" aria-hidden="true">${labels}</div>
      <ol class="tt__sets">${items}</ol>
    </div>
  </div>
</div>`;
  }).join('\n');

  const stageFilters = STAGES.map((s) =>
    `<label class="chip" data-stage="${s.id}"><input type="checkbox" name="stage" value="${s.id}" checked><span>${esc(s.name)}</span></label>`,
  ).join('');

  return `<div class="tt" data-tt>
  <div class="tt__bar">
    <div class="tt__days" role="tablist" aria-label="Festival day">${tabs}</div>
    <fieldset class="tt__filters">
      <legend>Stages</legend>
      ${stageFilters}
    </fieldset>
    <label class="chip chip--mine"><input type="checkbox" name="mine" data-mine><span>My schedule only <output class="mine-count" data-mine-count>0</output></span></label>
  </div>
  <p class="tt__empty" data-tt-empty hidden>No sets match. Turn a stage back on, or star a few sets first.</p>
  ${panels}
</div>`;
}

/* ── Artist ───────────────────────────────────────────────────────────── */

export function renderArtist(a: Artist, base: string): string {
  const d = dayById(a.day);
  const s = stageById(a.stage);
  // Compare by slug: in dev the plugin and this module can hold different copies of the data.
  const i = ARTISTS.findIndex((x) => x.slug === a.slug);
  const prev = ARTISTS[(i - 1 + ARTISTS.length) % ARTISTS.length];
  const next = ARTISTS[(i + 1) % ARTISTS.length];
  const sameDay = forDay(a.day).filter((x) => x.slug !== a.slug).sort(byStart);
  // The longest word sets the size, so the name fills its column without breaking a word.
  const longest = Math.max(...a.name.split(/\s+/).map((w) => w.length));
  const fit = Math.max(4.4, Math.min(12, 52 / (longest * 0.74)));
  return `<article class="artist" data-day="${a.day}">
  <div class="artist__sheet">
    <div class="artist__media">
      ${portrait(a, 'artist__portrait', 720, 900)}
      <span class="artist__tier">${a.tier === 'headliner' ? 'Headliner' : a.tier === 'feature' ? 'Feature' : 'Early bill'}</span>
    </div>
    <header class="artist__head">
      <h1 class="artist__name" style="--fit:${fit.toFixed(2)}">${op(a.name, 'stretch')}</h1>
      <p class="artist__from">From ${esc(a.from)}</p>
    </header>
    <dl class="label label--big">
      <div><dt>Day</dt><dd>${d.short} ${d.date}</dd></div>
      <div><dt>Stage</dt><dd>${s.name}</dd></div>
      <div><dt>Set</dt><dd>${a.start}–${a.end}</dd></div>
      <div><dt>BPM</dt><dd>${a.bpm[0]}–${a.bpm[1]}</dd></div>
    </dl>
    <div class="artist__copy">
      <ul class="tags" aria-label="Genres">${a.genres.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>
      <p class="artist__bio">${esc(a.bio)}</p>
      <p class="artist__expect"><strong>Expect:</strong> ${esc(a.expect)}</p>
      <div class="artist__actions">
        <button type="button" class="btn btn--ink" data-star="${a.slug}"><span data-star-label>Add to my schedule</span></button>
        <a class="btn btn--line" href="${base}schedule/?day=${a.day}">See ${d.name} timetable</a>
      </div>
    </div>
  </div>
  <section class="artist__more" aria-labelledby="more-h">
    <h2 id="more-h" class="artist__more-h">Also on ${d.name}</h2>
    <ul class="artist__also">
      ${sameDay.map((x) => `<li><a href="${artistHref(x, base)}"><span>${esc(x.name)}</span><span>${stageById(x.stage).code} · ${x.start}</span></a></li>`).join('\n      ')}
    </ul>
  </section>
  <nav class="artist__pager" aria-label="More artists">
    <a href="${artistHref(prev, base)}" rel="prev"><span class="sr-only">Previous artist: </span><span aria-hidden="true">←</span> ${esc(prev.name)}</a>
    <a href="${base}lineup/">Full line-up</a>
    <a href="${artistHref(next, base)}" rel="next"><span class="sr-only">Next artist: </span>${esc(next.name)} <span aria-hidden="true">→</span></a>
  </nav>
</article>`;
}

/* ── Registry ─────────────────────────────────────────────────────────── */

export function renderBlock(name: string, base: string): string {
  switch (name) {
    case 'home-headliners':
      return homeHeadliners(base);
    case 'tape':
      return tape();
    case 'tape-alt':
      return tape('tape--alt');
    case 'home-days':
      return homeDays(base);
    case 'home-stages':
      return homeStages();
    case 'lineup-poster':
      return lineupPoster(base);
    case 'lineup-index':
      return lineupIndex(base);
    case 'schedule':
      return schedule(base);
    case 'fest-dates':
      return FESTIVAL.dates;
    case 'act-count':
      return String(ARTISTS.length);
    default:
      throw new Error(`pulse-html: unknown render block "${name}"`);
  }
}
