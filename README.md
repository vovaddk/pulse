# PULSE — a risograph flyer for a festival that doesn't exist

A visual-showcase website for **PULSE 2027**, a *fictional* three-day electronic music festival:
36 invented acts on four stages at an invented shipyard, Harbour Works, Port Veyra.
The point of the project is how it looks, moves and feels, with the engineering held to a
high floor underneath: fast, accessible, keyboard-friendly, calm on request and photosensitivity-safe.

![PULSE: the flyer's inks drifting with the cursor, the loop playing into the halftone sun, the line-up print preview and starring a set](docs/pulse.gif)

> Everything here is made up: the festival, the site, every artist, price and place. Nothing is
> for sale, no form sends anything anywhere, and no data leaves the browser.

## Concept

Festival sites usually default to a black screen, a looping aftermovie and a neon glow. PULSE goes
back to the paper that has always sold a rave: **the flyer someone pressed into your hand at the
club door**. Cheap copier stock, two fluorescent risograph inks printed one drum at a time, never
quite in register.

The web adds what paper can't do:

- **The inks drift.** Every display line is printed as plates: a readable key plate plus two
  fluorescent colour plates, multiplied like real overprint. Scroll fast or move the cursor and the
  plates slide out of register and the headlines squash on their width axis; stop, and a spring
  pulls everything back into register.
- **The sun listens.** The halftone sun on the flyer and the bigger one in "Hear it before you go"
  are a live audio visual, driven by a loop synthesised in the tab (no samples). It starts only on
  **Play the loop**, can be muted or stopped, and never flashes.
- **Each day is its own print run.** Friday is pink + yellow, Saturday blue + pink, Sunday green +
  orange. A day's sheet, its artists' pages, the timetable tab and the ticket you pick all swap
  to that day's two inks.

The full visual direction (palette, type, motion principles, page compositions) is in
[docs/direction.md](docs/direction.md); the design system as built is in [DESIGN.md](DESIGN.md).

## Pages

| Page | What happens there |
| --- | --- |
| **Home** (`/`) | The flyer on the desk: PULSE overprinted, headliners stacked by billing, a tear-off ticket stub. A strip of torn tape with the names, the loop with its halftone sun, three day flyers (each day's full bill in falling sizes) that deal themselves on top of each other as you scroll, the four stages as a printed opening-hours chart, a closing ticket. |
| **Line-up** (`/lineup/`) | All 36 names as one poster, sized by billing. Point at or tab to a name: it prints in its day's inks and pulls a halftone portrait print beside it. Day filter re-inks the page. A–Z index with an end-label grid per artist (day, stage, time) and a star. |
| **Schedule** (`/schedule/`) | Day tabs (arrow keys, Home/End, `?day=` in the URL). A stage × time grid on tablet and desktop that scrolls sideways with sticky stage labels; a time-ordered list on phones. Filter by stage, "My schedule only", stars saved to `localStorage`, clash warnings, clear with undo. |
| **Artist** (`/artist/<slug>/`) | 36 pre-rendered pages: a large generative duotone portrait, the name fitted to the sheet, day / stage / set / BPM, genres, bio, what to expect, add to my schedule, the rest of that day, previous/next. |
| **Tickets** (`/tickets/`) | Three tiers as perforated tickets with steppers, a day picker that re-inks the page, a live order summary, an eight-ticket limit, and a checkout that explains it is switched off. |
| **Info** (`/info/`) | A riso-printed SVG site map with legend, getting there, access (step-free, quiet room, strobe-free stage) and an FAQ built on `<details name>`. |
| **404** | "Wrong stage." |

## Techniques

- **Vanilla TypeScript + Vite 8 MPA, no UI framework.** A small Vite plugin
  ([plugins/pulse-html.ts](plugins/pulse-html.ts)) adds partials, `%BASE%` links for GitHub Pages,
  `aria-current` navigation, build-time rendering of every data-driven block
  ([src/render/blocks.ts](src/render/blocks.ts)) and one real HTML file per artist. Every page
  ships its content in the HTML; scripts only enhance it.
- **Variable type as a material.** Anybody (`wdth` 50–150, `wght` 100–900) for display and text,
  Martian Mono only for data (times, BPM, prices). One spring
  ([src/lib/motion.ts](src/lib/motion.ts)) turns scroll velocity and the cursor into four CSS custom
  properties (`--drift`, `--stretch`, `--mx`, `--my`); CSS turns those into plate offsets and
  `font-stretch`. Nothing is written when motion is reduced.
- **Overprint, not shadows.** Colour plates are `aria-hidden` duplicates with
  `mix-blend-mode: multiply`; the key plate carries the text and the contrast.
- **Generative duotone portraits** ([src/visual/portrait.ts](src/visual/portrait.ts)). Each slug
  seeds a figure (head, hair, shoulders, light direction) and a background motif. The shading is
  screened in ink A at 15°, the background in ink B at 75°, drawn on two canvases so the plates can
  drift in CSS. Deterministic, lazy (IntersectionObserver + idle callbacks), one plate per task.
- **Web Audio loop** ([src/audio/engine.ts](src/audio/engine.ts)): kick, hats, clap, a rolling
  sawtooth bass through a resonant low-pass, and a detuned minor pad, scheduled with a look-ahead
  clock at 126 BPM. An `AnalyserNode` sits before the mute gain, so muting silences the sound
  while the visuals keep listening.
- **Audio-reactive halftone** ([src/visual/sun.ts](src/visual/sun.ts)): bass sets the disc, every
  kick sends a ring of denser dots outward, the mids lean the second plate. Bands are smoothed with
  slow releases; colours never change, only dot sizes.
- **Page transitions**: cross-document View Transitions (`@view-transition`). The old sheet leaves
  downward, the new one feeds in from the top; the masthead stays put. Same-document transitions
  for the day filter and timetable tabs.
- **Modern CSS**: container queries and `cqi` type (each headliner is sized against its own
  column), subgrid for the stage-hours chart, a sideways-scrolling timetable with sticky stage
  labels, `:has()` chips, `<details name>` with `::details-content`, `color-mix()`, `text-wrap`.
- **Print details as authored SVG**: hand-inked pill outlines as a 9-slice `border-image`, torn
  tape ends as an SVG `mask`, halftone screens as dot patterns, a riso site map.
- **Font loading without layout shift**: both faces are preloaded and the page body waits at most
  450 ms for them (as `FontFace`s from the preload URLs), so the wide type is laid out once.

## Calm, accessible, safe

- **Reduced motion** (`prefers-reduced-motion: reduce`) and a **Still** toggle in the header (for
  anyone, remembered locally): plates stay in register, no stretch, no letter entrance, no tape
  travel, no page transitions. The audio visual still answers the music, only slowly. Still is also
  the pause control for the moving tape strips (WCAG 2.2.2).
- **Photosensitivity** (WCAG 2.3.1): no full-field luminance change, fixed ink colours, smoothed
  bands; the strongest periodic change is the kick at 2.1 Hz. An automated test samples the
  playing visual every frame and fails above three flashes a second (measured: **0**; ink coverage
  moves within 5–8% of the canvas). The idle "breathing" only starts once the page has loaded.
- **Keyboard**: skip link, visible focus in the palette, roving-tabindex tabs, focusable timetable
  scroller, focus-triggered line-up prints. Custom cursor only for a fine pointer with motion on.
- **No autoplay audio**; the AudioContext is created on the first press of Play.

## Scores

Lighthouse 13.6, Playwright's Chromium, local `vite preview` of the production build:

<!-- lighthouse-table -->
| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | mobile | 97 | 100 | 100 | 100 | 1.8 s | 0.001 |
| Line-up | mobile | 99 | 100 | 100 | 100 | 1.8 s | 0 |
| Schedule | mobile | 99 | 100 | 100 | 100 | 1.8 s | 0 |
| Artist | mobile | 99 | 100 | 100 | 100 | 1.8 s | 0 |
| Tickets | mobile | 99 | 100 | 100 | 100 | 1.8 s | 0 |
| Info | mobile | 99 | 100 | 100 | 100 | 1.8 s | 0 |
| Home | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 |
| Line-up | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 |
| Schedule | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 |
| Artist | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 |
| Tickets | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 |
| Info | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 |
<!-- /lighthouse-table -->

Mobile performance is the noisiest number: on this machine, with other builds running, repeated
runs of the home page landed between 96 and 99. Accessibility, best practices and SEO are 100 on
every run.

Playwright: **45 tests** pass (desktop 1440 × 900 and Pixel 7): every page renders without console
errors or horizontal overflow, all 36 artist pages exist, navigation, line-up filter and print
preview and its screen-reader count, timetable tabs/filters/stars/clashes/persistence/undo,
keyboard focus kept when a star is removed, ticket totals and limit, Still
mode, audio play/mute/stop, **axe WCAG 2.2 AA on 7 pages**, reduced motion, photosensitivity.

Weight: the heaviest page script is 10.7 kB gzipped (shared, includes the festival data); CSS is
~12 kB gzipped per page; two variable fonts, 57 kB + 38 kB.

## Screenshots

| | |
| --- | --- |
| ![Home at 1440](docs/screenshots/home-1440.jpg) | ![Home at 375](docs/screenshots/home-375.jpg) |
| ![Line-up at 1440](docs/screenshots/lineup-1440.jpg) | ![Schedule at 1440](docs/screenshots/schedule-1440.jpg) |
| ![Artist at 1440](docs/screenshots/artist-1440.jpg) | ![Tickets at 1440](docs/screenshots/tickets-1440.jpg) |
| ![Info at 1920](docs/screenshots/info-1920.jpg) | ![Schedule at 768](docs/screenshots/schedule-768.jpg) |

All 24 captures (six pages × 375 / 768 / 1440 / 1920) are in [docs/screenshots](docs/screenshots).

## Run it

```sh
npm install
npm run dev          # http://localhost:5847
npm run build        # typecheck + build to dist/ (36 artist pages included)
npm run preview      # http://localhost:4847, the production build
npm test             # Playwright against a fresh preview on :4848
npm run lighthouse   # needs `npm run preview` running
npm run screenshots  # docs/screenshots, needs `npm run preview`
npm run gif          # docs/pulse.gif, needs `npm run preview`
```

The first Playwright run needs a browser: `npx playwright install chromium`.

## Deploy

`.github/workflows/ci.yml` runs typecheck, build and the Playwright suite on push and pull
request, plus a report-only Lighthouse job. `.github/workflows/deploy.yml` builds with
`BASE=/<repo>/` and publishes `dist/` to GitHub Pages; it is **manual** (`workflow_dispatch`) until
you add a `push` trigger. In the repository settings, set Pages → Source to **GitHub Actions**.

## What was and wasn't verified

- Verified locally on Windows in Chromium (Playwright and the desktop app's browser): everything
  listed under Scores, plus visual checks at 375, 768, 1024, 1280, 1440 and 1920 px, and an
  independent design review (two rounds; its last three fixes, the torn tape edge, the unbroken
  bill names and the phone stages chart, were checked by me in screenshots, not re-reviewed).
- Not verified: Firefox and Safari by hand. Cross-document view transitions are a Chromium /
  Safari 18.2+ enhancement; Firefox navigates instantly, by design. The CI and Pages workflows have
  never run (nothing has been pushed). Lighthouse numbers on GitHub Pages will differ from local.

## Credits

- Type: [Anybody](https://github.com/Etcetera-Type-Co/Anybody) by Etcetera Type Co and
  [Martian Mono](https://github.com/evilmartians/mono) by Evil Martians, both SIL Open Font
  License 1.1. The latin variable files come from Fontsource and are self-hosted in [src/fonts](src/fonts) with their licences.
- Sound: synthesised in the browser; no recordings.
- Images: generated in code (portraits, halftones, map); no photographs.
- GIF encoding: [gifenc](https://github.com/mattdesl/gifenc) (MIT) and pngjs (MIT), dev-only.

Design and code by [vovaddk](https://github.com/vovaddk).
