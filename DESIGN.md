---
name: PULSE
description: A fictional three-day electronic music festival, sold the way raves were always sold, as a risograph flyer in your hand.
colors:
  stock: "#f4f2ee"
  desk: "#c8c4bb"
  desk-deep: "#b5b0a5"
  black: "#1a1a1a"
  black-soft: "#3a3836"
  pink: "#ff48b0"
  yellow: "#ffe800"
  blue: "#0078bf"
  green: "#00a95c"
  orange: "#ff7477"
  key-fri: "#d1007a"
  key-sat: "#002183"
  key-sun: "#004c2a"
  stock-dim: "#d9d6cf"
typography:
  display:
    fontFamily: "Anybody, 'Anybody Fallback', 'Arial Narrow', sans-serif"
    fontSize: "20.6cqi"
    fontWeight: 900
    lineHeight: 0.8
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Anybody, 'Anybody Fallback', 'Arial Narrow', sans-serif"
    fontSize: "clamp(2.4rem, 1.2rem + 5vw, 6rem)"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 125"
  title:
    fontFamily: "Anybody, 'Anybody Fallback', 'Arial Narrow', sans-serif"
    fontSize: "clamp(1.35rem, 1rem + 1vw, 2.2rem)"
    fontWeight: 900
    lineHeight: 1
    fontVariation: "'wdth' 125"
  body:
    fontFamily: "Anybody, 'Anybody Fallback', 'Arial Narrow', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "Anybody, 'Anybody Fallback', 'Arial Narrow', sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 118"
  label:
    fontFamily: "'Martian Mono', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.06em"
  label-small:
    fontFamily: "'Martian Mono', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
rounded:
  none: "0"
  pill: "999px"
  round: "50%"
spacing:
  gutter: "clamp(0.75rem, 2.6vw, 2.75rem)"
  sheet-max: "1720px"
  sheet-pad: "clamp(1rem, 3vw, 3rem)"
  section: "clamp(3rem, 8vw, 7rem)"
  target: "2.75rem"
components:
  button-ink:
    backgroundColor: "{colors.black}"
    textColor: "{colors.stock}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0.75em 1.35em 0.8em"
    height: "3rem"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.black}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0.75em 1.35em 0.8em"
    height: "3rem"
  button-line-hover:
    backgroundColor: "color-mix(in srgb, var(--ink-b) 70%, var(--stock))"
  tool:
    backgroundColor: "transparent"
    textColor: "{colors.black}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.35rem 0.8rem"
    height: "2.75rem"
  tool-pressed:
    backgroundColor: "{colors.black}"
    textColor: "{colors.stock}"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.black}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 1rem"
    height: "2.75rem"
  chip-selected:
    backgroundColor: "{colors.yellow}"
  stub:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.black}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "1.25rem"
  star:
    backgroundColor: "{colors.stock}"
    rounded: "{rounded.round}"
    size: "2.75rem"
  star-pressed:
    backgroundColor: "{colors.black}"
  sheet:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.black}"
    rounded: "{rounded.none}"
    padding: "{spacing.sheet-pad}"
  masthead:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.black}"
    typography: "{typography.label}"
    padding: "0.6rem {spacing.gutter}"
---

# Design System: PULSE

## Overview

**Creative North Star: "The Riso Flyer"**

Every surface is a printed sheet of cool copier stock lying slightly askew on a grey desk. There are no "colours" in this system, only inks and stock: one black key plate that carries all the text, and two fluorescent inks per festival day that overprint with multiply and sit a hair out of register. Images are halftone screens drawn on canvas, never photographs. Depth is paper on a desk, not interface layers.

The page is dense and loud like a flyer: condensed-to-expanded display type set at poster scale, monospaced typewriter labels for facts, ruled grids, tear-off stubs with perforations and barcodes, tape strips across the gutters. Motion is ink registration: scroll velocity and the cursor push the plates apart and stretch headlines on the width axis, then a spring pulls everything back into register. With reduced motion or the Still toggle, every plate sits in register and nothing travels.

The world explicitly refuses the black-screen, aftermovie-and-neon-glow festival page: no glass, no glow, no gradient-as-colour, no icon tiles.

**Key Characteristics:**
- Two fluorescent inks per day, switched by `data-day` (FRI pink + yellow, SAT blue + pink, SUN green + orange), always over the same stock and black key.
- Overprint by `mix-blend-mode: multiply` with deliberate misregistration offsets.
- Sheets tilted between -1.1deg and 1.2deg; they straighten to 0deg at 900px and below.
- One variable display face (Anybody) driven on its width axis, one mono (Martian Mono) for every label.
- Square-cut ink blocks for buttons; hand-inked pills only for chips and tags.
- Grain on every sheet, a coarser grain on the desk.

## Colors

A riso drum set: real risograph ink values over a cool off-white stock, with a deep shade of each day's lead ink reserved for text.

### Primary
- **Riso Black (key plate)** (`black`): all body text, rules, borders, the ink-block button fill, the back-of-flyer footer sheet. It is the only ink that carries small text everywhere.
- **Day Key** (`key-fri` deep magenta, `key-sat` deep ultramarine, `key-sun` deep forest): exposed as `--ink-key`. A shade of the day's lead ink that still holds 4.5:1 on stock; used for the text layer of overprinted headlines, headliner names, clash notes, the masthead year.

### Secondary
- **Fluorescent Pink** (`pink`): FRI ink A, SAT ink B.
- **Fluorescent Yellow** (`yellow`): FRI ink B; also the global focus halo and the selection colour.
- **Riso Blue** (`blue`): SAT ink A; the faint third plate sliced into the hero wordmark.
- **Riso Green** (`green`): SUN ink A.
- **Fluorescent Orange** (`orange`): SUN ink B (a coral, as the real riso ink is).

Inks are consumed only through role variables: `--ink-a` (lead plate: misregistered button plate, nav underline on hover, cursor dot, list bullets) and `--ink-b` (second plate: stubs, selected chips and tabs, tape, highlight fills, hover tints via `color-mix`).

### Neutral
- **Copier Stock** (`stock`): every sheet, flyer, poster and card, always under the grain texture. Cool, never cream.
- **Grey Desk** (`desk`, `desk-deep`): the page background the sheets lie on, with its own grain.
- **Soft Black** (`black-soft`): hover state of the dark audio deck pill only.
- **Dim Stock** (`stock-dim`): secondary text on black sheets (footer notes, order notes).

### Named Rules
**The Key Plate Rule.** Text is carried by the black key or the day's deep key ink. Fluorescent inks are for mass, overprint, fills and display-scale letters, never for small running text.

**The Day Ink Rule.** No component hard-codes pink, yellow, blue, green or orange. It asks for `--ink-a`, `--ink-b` or `--ink-key`, and the nearest `[data-day]` decides which drum is loaded.

**The Multiply Rule.** Where two inks meet they multiply; they never sit on top with opacity or a glow.

## Typography

**Display Font:** Anybody (variable, weight 100-900, width 50-150%), with a metric-matched Arial fallback
**Body Font:** Anybody
**Label/Mono Font:** Martian Mono (variable, weight 100-800, width 75-112.5%)

**Character:** A poster grotesque whose width axis is the expressive instrument: headliners condensed to 76-88%, section heads expanded to 125-150%, and the registration spring stretches it live. Martian Mono is the typewriter that fills in dates, times, prices and stamps.

### Hierarchy
- **Display** (900, container-sized 20.6cqi on the hero, 21cqi day titles, line-height 0.78-0.8, -0.035 to -0.045em): the wordmark, day names (FRI / SAT / SUN), page titles fitted to their sheet width, the 404 code.
- **Headline** (900, width 125-135%, clamp(2.4rem, 1.2rem + 5vw, 6rem), 0.86-0.92, uppercase): section titles, closer, ticket tier names, footer slogan.
- **Title** (900, width 110-125%, 1.25-2.2rem, line-height 1, uppercase): stage names, card names, info card heads, schedule names.
- **Body** (400, 1.0625rem, 1.5; ledes step up to 1.25rem): running text, max 44-62ch.
- **Button** (800, width 118%, 1.125rem, 1.05): ink-block and line buttons.
- **Label** (Martian Mono 700, 0.75-0.8125rem, line-height 1, 0.04-0.08em, uppercase): nav, chips, stubs, dates, set times, prices, legend text. A lighter 600 at 0.6875rem for label-grid terms. Numerals are tabular.

### Named Rules
**The Width Axis Rule.** Hierarchy is set with font-stretch as much as size. Headliners condense, headings expand; do not fake width with letter-spacing or transforms.

**The Typewriter Rule.** Every fact (time, date, price, stage code, count) is Martian Mono, uppercase, tabular. Every name and claim is Anybody.

## Layout

A desk with sheets on it. The page background is the grey desk; content sits on stock sheets capped at 1720px (`sheet-max`), with a fluid gutter of clamp(0.75rem, 2.6vw, 2.75rem). Sheets pad at clamp(1rem, 3vw, 3rem) and sections breathe at clamp(3rem, 8vw, 7rem) above.

Sizing is container-driven: hero, poster, page head and artist sheets are inline-size containers, and their headline type is set in `cqi` so names fit their own column and can never collide with neighbours. Grids are honest print grids: the hero flyer is three columns (bill, info, stub), stages share one 12:00-06:00 axis by subgrid, the timetable is a 72-slot quarter-hour grid with a sticky stage column.

Day flyers stack as sticky sheets dealt one over the other on desktop. At 900px the flyers straighten (rotate 0), multi-column sheets collapse to one, the vertical stub becomes a horizontal one, and a fixed tear-off strip carries the ticket action at the bottom of the screen. At 720px the timetable becomes a time-ordered list. Breakpoints in use: 1100px, 900px, 720px, 560px.

### Named Rules
**The Desk Rule.** Content never floats on the bare page: it is printed on a sheet, a stub, a ticket or tape, and the desk shows around it.

## Elevation & Depth

Depth is physical paper, not UI elevation. Sheets cast one warm, low, diffuse shadow (rgb(40 30 20)) onto the desk and are tilted by a fraction of a degree; nothing else is lifted. Within a sheet the system is flat: separation comes from 2-3px black rules, ink fills and overprint, never from shadows.

### Shadow Vocabulary
- **Sheet** (`box-shadow: 0 1px 1px rgb(40 30 20 / 0.12), 0 10px 30px -8px rgb(40 30 20 / 0.35)`): the base flyer sheet.
- **Sheet tight** (`box-shadow: 0 10px 30px -10px rgb(40 30 20 / 0.4)`): poster, tickets, stages, schedule, info sheets.
- **Card** (`box-shadow: 0 6px 18px -10px rgb(40 30 20 / 0.5)`): small A-Z artist cards.
- **Dealt** (`box-shadow: 0 1px 1px rgb(40 30 20 / 0.12), 0 -6px 30px -12px rgb(40 30 20 / 0.35), 0 14px 34px -12px rgb(40 30 20 / 0.45)`): stacked day flyers, shadowed both ways.
- **Held print** (`box-shadow: 0 14px 30px -12px rgb(40 30 20 / 0.55)`): the floating line-up preview print and mobile strip.

### Named Rules
**The Paper-Only Shadow Rule.** Only a whole sheet of paper casts a shadow, and only onto the desk. Buttons, chips and inner panels never carry drop shadows; the ink button's offset block is a misregistered colour plate, not a shadow.

## Shapes

Print geometry. Sheets, stubs, tickets, buttons, timetable sets and rules are square-cut (0 radius). Two round forms exist and each has one job: the hand-inked pill (999px, outlined by an SVG felt-tip stroke drawn twice through `border-image`) for chips, tags and stage pills; and the circle (50%) for the star toggle, map legend keys, the FAQ plus, list bullets and the ink-dot cursor. Edges are made by printing processes: radial-gradient perforations along stubs, dashed tear lines, torn tape ends cut by an SVG mask, barcode stripes from a repeating gradient.

## Components

### Buttons
Ink blocks, pressed onto the sheet.
- **Shape:** square-cut (0), min height 3rem.
- **Ink (primary):** black fill, stock text, display font 800 at width 118%. A `--ink-a` plate is printed beneath with multiply, offset 0.4rem / 0.35rem.
- **Hover / Active:** the block lifts -0.12rem while its plate slides further out (0.6rem / 0.55rem); on press the block drops 0.15rem and the plate closes almost into register. 0.35s out-expo.
- **Line (secondary):** transparent with a 2.5px inset black rule; hover fills with `--ink-b` at 70% over stock.
- **On black sheets:** the order button inverts to a stock block with the `--ink-b` plate.

### Chips
- **Style:** transparent, hand-inked pill outline, Martian Mono 700 0.8125rem uppercase, min height 2.75rem. A real checkbox or `aria-pressed` drives state.
- **State:** selected fills with `--ink-b`; on filter rows a pressed chip is solid black with stock text. Hover tints `--ink-b` at 45%.

### Tools (masthead pills)
2px black outline pill, mono label. The audio deck is solid black with an `--ink-b` play glyph and live meter; Still mode is a pressed black tool.

### Stub and Ticket (signature)
The tear-off stub is a `--ink-b` block in mono uppercase with a punched perforation edge, a serial number ("Nº 004127, Admit one"), the price and a barcode. A ticket is a stock sheet joined to its stub by a 2.5px dashed tear line; the featured tier loads `--ink-a` on its stub. At 900px the stub moves below and the tear line turns horizontal.

### Label Grid
Spec cells ruled by 2px black lines on top and left of the grid, right and bottom of each cell: a mono 600 uppercase term over a 700 tabular value. Used for artist facts, loop specs and card data; a large variant sets values in the display face.

### Star (my schedule)
2.75rem circle, 2px black outline, stroked star. Pressed: black fill with the star printed in `--ink-b`. Press scales to 0.9.

### Overprint Headline (signature)
A headline built from three copies: the key copy in `--ink-key` carries the text for assistive tech; `--ink-a` and `--ink-b` copies sit behind it, multiplied and offset by fractions of an em plus the live `--drift`, `--mx`, `--my`. The hero wordmark drops the key and prints in pure ink A + B with a 42% slice of `--ink-c`. On the line-up poster, non-headliners print black until hovered, when the colour plates fall in.

### Tape
A tilted (-1.2deg or 1deg) translucent strip of `--ink-b` or `--ink-a` with grain, lengthwise streaks and torn masked ends, running a display-type marquee (70s and 85s, reversed). Static under reduced motion or Still.

### Halftone Plates
Every image (portraits, hero sun, the loop visual) is a canvas AM dot screen: one canvas per ink, multiplied, at riso screen angles (about 15deg for ink A, 75deg for ink B), deterministic per seed. Portrait plates print slightly out of register and settle when the sheet lands. A CSS radial-gradient stands in before JS so the first frame is never empty.

### Navigation
- **Masthead:** sticky stock bar with a 2px black bottom rule; heavy expanded wordmark with the year in day-key mono; mono uppercase nav. Hover draws a thin `--ink-a` bar under the link; the current page gets a thicker `--ink-b` bar behind the text. At 900px the nav drops to its own justified row.
- **Mobile strip:** below 900px a fixed `--ink-b` tear-off strip with a 2.5px black border and dashed tear carries "Get tickets" on every page except tickets and 404.
- **Footer:** the back of the flyer, a black grained sheet rotated 0.6deg with the slogan in `--ink-b`.

### Motion
Ink settles, it does not bounce: `--ease-ink` cubic-bezier(0.19, 1, 0.22, 1) for presses and plates, `--ease-out` cubic-bezier(0.16, 1, 0.3, 1) for entrances. Page changes feed paper (old sheet drops 8vh and rotates out in 0.32s, new one feeds from -12vh in 0.55s); the masthead stays put. Hero letters are hand-set once on load. Entrances move ink, never hide it.

## Do's and Don'ts

### Do:
- **Do** print every surface on stock (`#f4f2ee`) with the grain texture, over the grey desk.
- **Do** reach inks only through `--ink-a`, `--ink-b`, `--ink-key` under a `data-day` scope.
- **Do** overprint with `mix-blend-mode: multiply` and offset plates by fractions of an em.
- **Do** set every fact in Martian Mono uppercase with tabular numerals, and every name in Anybody on its width axis.
- **Do** keep interactive targets at least 2.75rem and give focus a 3px black outline with a 6px yellow halo.
- **Do** straighten tilted sheets to 0deg at 900px and below.
- **Do** give every motion a still equivalent: plates in register, no marquee travel, no transitions under reduced motion or Still.

### Don't:
- **Don't** use glass, glow, neon, gradient-as-colour fills or dark-mode festival chrome.
- **Don't** set small running text in a fluorescent ink.
- **Don't** round buttons, sheets or stubs; pills are for chips and tags only.
- **Don't** put drop shadows on anything smaller than a sheet.
- **Don't** use photographs or icon tiles; images are halftone screens, icons are inline SVG marks.
- **Don't** flash: no full-field luminance change, never more than 3 per second.
