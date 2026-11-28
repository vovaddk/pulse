# PULSE — visual direction

**World: Riso Flyer.** Every page of PULSE is the flyer someone pressed into your hand at the club door:
cheap copier stock, two fluorescent risograph inks printed one drum at a time, never quite in register.
Chosen by the user from a decision round of five directions (2026-11-28).

## Thesis

Festival sites default to a black screen, a looping aftermovie and a neon glow. PULSE refuses the
screen-as-nightclub and goes back to the paper that actually sells a rave: the flyer. Print is the
energy — saturated ink, overprint, misregistration, grain — and the web adds what paper can't: the
inks drift apart when you move fast and snap back into register when you stop, and the halftone
"sun" on the front breathes with a loop synthesised in your browser.

## Palette — riso inks on copier stock

The site has no "colours", only **inks** and **stock**. Inks overlap with `mix-blend-mode: multiply`,
so every overlap produces a third colour for free, exactly like the drum.

| Role | Ink | Hex | Notes |
| --- | --- | --- | --- |
| Stock | Copier white | `#F4F2EE` | Cool off-white with grain. Never cream. |
| Key | Riso black | `#1A1A1A` | All body text, rules, controls. |
| FRI | Fluorescent Pink + Yellow | `#FF48B0` + `#FFE800` | Overprint → hot orange. |
| SAT | Blue + Fluorescent Pink | `#0078BF` + `#FF48B0` | Overprint → violet. |
| SUN | Green + Fluorescent Orange | `#00A95C` + `#FF7477` | Overprint → olive. |

**Per-day themes**: a day (or an artist playing that day) swaps the two ink variables
`--ink-a` / `--ink-b`. Text always sits in riso black on stock or on the lightest ink, so contrast
never depends on fluorescent ink. Fluorescent inks are for mass and overprint, never for small text.

Colour strategy: **Committed** — the two inks of the day carry 30–50% of every screen as fields,
blobs, halftones and overprinted type; black and stock do the reading.

## Type

- **Anybody** (variable, `wdth` 50–150, `wght` 100–900) — the display voice and running text.
  Condensed-to-extended is the flyer's loudness dial. Headlines are huge and *stretch*: scroll
  velocity and the cursor feed one CSS variable (`--stretch`) that pushes `font-stretch` on every
  display line, so a fast flick squashes the page and a stop springs it back.
- **Martian Mono** (variable, `wdth` + `wght`) — only for data: times, dates, BPM, prices, stage
  codes, ticket numbers. Tabular numerals everywhere data lines up.
- Self-hosted via Fontsource, `font-display: swap`, latin subset only.

Scale: display lines are fluid `clamp()` with up to a 2.5× ratio; body 1rem–1.125rem, measure ≤ 68ch,
line-height 1.5. Headings balanced; body `text-wrap: pretty`.

## Material & components

- **Grain**: one tiled SVG-noise texture multiplied over the stock (static, rasterised once).
- **Overprint type**: display text is printed twice (ink A and ink B) with a 2–6px
  misregistration offset, multiplied. The black key plate stays aligned and carries legibility;
  the colour plates are `aria-hidden` duplicates.
- **Halftone**: imagery is screened into dots: generative duotone artist portraits (deterministic
  per artist, two screens at different angles), the audio "sun", the site map's fills.
- **Tear-off stub**: the ticket call to action is a perforated stub — dashed edge, admit-one
  numbering, barcode — on the right edge of the home flyer and as a sticky stub on mobile.
- **Chips are hand-inked pills**; buttons are solid black ink blocks with a misregistered colour
  plate under them (an ink layer, not a drop shadow).
- **Tape strips**: marquee bands are strips of printed tape with the line-up repeating across them.
- No glass, no gradients-as-colour, no glow, no icon tiles.

## Motion principles

1. **Ink registration is the signature interaction.** Inks drift on fast scroll and cursor
   proximity, then spring back into register (critically damped, ~450 ms). One variable drives it.
2. **Paper feeds, it doesn't fade.** Page navigation is a cross-document view transition where the
   old sheet slides out and the new sheet feeds in from the top with a slight rotation, like a
   sheet leaving the drum.
3. **Letters are set by hand.** The home headline enters letter by letter with tiny rotations, once.
4. **One loud moment per page**, quiet elsewhere. Exponential ease-out; content is visible by
   default and never depends on an animation to appear.
5. **Audio is opt-in.** The loop exists only after PLAY. Visuals listen to smoothed band
   energies (attack 60 ms / release ≥ 260 ms) so nothing pulses faster than the kick (2.1 Hz).

## Calm version and safety

- `prefers-reduced-motion: reduce` → plates stay in register, no stretch, no marquee travel, no
  view transitions, no letter entrance; the audio visual still answers the music but only by
  slow size changes. A **Still** toggle in the header gives the same calm mode to anyone, and is
  the pause control for the moving tape strips (WCAG 2.2.2).
- Photosensitivity: no full-field luminance flashes; the visual never changes brightness more than
  3 times per second (WCAG 2.3.1), and colours are fixed inks, only dot size moves.
- Custom cursor (an ink roller dot) only on fine pointers and with motion allowed; the native
  cursor is never hidden over text inputs or controls.

## Page compositions

- **Home** — the flyer, tilted on the desk: PULSE overprinted at full width, the headliners stacked
  in falling sizes, dates and site typed beside a halftone sun, a tear-off ticket stub on the right.
  Below: a tape strip; the loop (PLAY, mute, and the halftone sun reacting); three day flyers, each
  in its own ink pair; the four stages; a closing stub.
- **Line-up** — one big poster stack of all 36 names sized by billing; filter by day; hovering or
  focusing a name prints it in the day's inks and pulls that artist's halftone portrait out.
- **Schedule** — day tabs; a horizontal stage × time grid on desktop, a time-ordered list on
  mobile; filter by stage; star sets into "My schedule" (saved locally), with clash warnings.
- **Artist** — a single flyer per artist: halftone portrait, the name stretched to the width, an
  end-label grid of day / stage / time / BPM, bio, what to expect, add to my schedule, next/prev.
- **Tickets** — tiers as tear-off tickets, quantity steppers, a running summary; UI only.
- **Info** — a riso-printed site map, travel, and an FAQ.
