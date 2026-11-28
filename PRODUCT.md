# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + TypeScript, multi-page app (MPA), no UI framework. Artist pages are pre-rendered at build time. Static output deployed to GitHub Pages. (Confirmed by the user, 2026-11-28.)

## Users

- Primary: people aged roughly 20–35 who go to electronic music festivals and clubs, deciding whether to go, who to see, and planning their three days with friends. They browse on a phone in transit or on a laptop when buying tickets. (Inferred from the brief.)
- Secondary: reviewers of the author's portfolio (recruiters, designers, developers) judging visual and front-end craft. (From the brief: this is one of four visual-showcase portfolio sites for GitHub user `vovaddk`.)

## Product Purpose

PULSE is a website for a **fictional** three-day electronic music festival. It exists to show front-end craft at Awwwards level: art direction, typography, colour, texture, motion and scroll feel, while staying fast and accessible. Success: it looks memorable at 375 / 768 / 1440 / 1920, scores Lighthouse ≥ 90 performance and ≥ 95 elsewhere, axe clean, keyboard reachable, with a calm reduced-motion version.

## Positioning

A portfolio piece, not a real event. Everything (festival, artists, venue, stages, prices) is invented and labelled as such.

## Operating Context

Pages: home, line-up, schedule (day/stage timetable), artist detail pages, tickets (tiers, UI only, no checkout), info (map, travel, FAQ). Visitors plan with a "my schedule" favourites list saved in localStorage. An audio-reactive visual runs from a self-synthesised Web Audio loop, started only by an explicit play button, with mute.

## Capabilities and Constraints

- All site text in English.
- Fictional festival and fictional artists only; no real musicians, labels, festivals or brands.
- Assets made by the author: generative graphics, SVG, canvas; images only via Figma MCP image generation; audio only Web Audio synthesis (or CC0 with credits).
- No autoplay audio. Nothing flashes more than 3 times per second (photosensitivity, WCAG 2.3.1).
- `prefers-reduced-motion` gets a calm, complete version.
- Custom cursor only as an enhancement.
- Tickets: UI only; no payment, no form that collects real data.
- Repo: `git init` only, nothing committed or pushed until the user asks. CI and Pages deploy workflows are written but not triggered.

## Brand Commitments

None beyond the name PULSE and "bold, energetic" from the brief.

## Evidence on Hand

None. There are no real artists, partners, attendance figures or press. Line-up, bios and prices are authored demonstration content and must be labelled fictional; no invented press quotes or sponsor logos.

## Product Principles

1. The festival is felt before it is read: the first viewport is sound, motion and type, not a hero card.
2. Planning stays effortless under the spectacle: timetable, filters and favourites are fast, clear and keyboard friendly.
3. Bold never means unsafe: every effect has a calm, flash-free equivalent.
4. Performance is part of the art direction: effects are bounded and lazy.

## Accessibility & Inclusion

WCAG 2.2 AA target; photosensitivity-safe (≤ 3 flashes/s, no large-area strobing); full reduced-motion path; keyboard operable; audio opt-in with visible mute.
