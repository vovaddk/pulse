/**
 * Every fact on this site is invented. PULSE, its site, its stages and all artists are fictional
 * demonstration content for a portfolio piece; any resemblance to real acts is coincidental.
 */

export type DayId = 'fri' | 'sat' | 'sun';
export type StageId = 'greenhouse' | 'tide' | 'foundry' | 'hangar';
export type Tier = 'headliner' | 'feature' | 'support';

export interface Day {
  id: DayId;
  short: string;
  name: string;
  date: string;
  iso: string;
  /** The colour name printed on that day's wristband. */
  colour: string;
  tagline: string;
}

export interface Stage {
  id: StageId;
  name: string;
  /** One-letter sign code used on site maps and wayfinding. */
  code: string;
  hours: string;
  blurb: string;
}

export interface Artist {
  slug: string;
  name: string;
  from: string;
  genres: string[];
  bpm: [number, number];
  tier: Tier;
  day: DayId;
  stage: StageId;
  /** "HH:MM"; times after midnight belong to the same festival night. */
  start: string;
  end: string;
  bio: string;
  /** A line about what the set will feel like. */
  expect: string;
}

export const FESTIVAL = {
  name: 'PULSE',
  edition: '2027',
  dates: 'Fri 18 – Sun 20 June 2027',
  datesShort: '18—20 JUN 2027',
  site: 'Harbour Works',
  town: 'Port Veyra',
  capacity: '18,000 a day',
} as const;

export const DAYS: Day[] = [
  { id: 'fri', short: 'FRI', name: 'Friday', date: '18 June', iso: '2027-06-18', colour: 'Sodium', tagline: 'The gates open, the harbour lights come on.' },
  { id: 'sat', short: 'SAT', name: 'Saturday', date: '19 June', iso: '2027-06-19', colour: 'Ultramarine', tagline: 'All four stages, sunrise to sunrise.' },
  { id: 'sun', short: 'SUN', name: 'Sunday', date: '20 June', iso: '2027-06-20', colour: 'Chlorophyll', tagline: 'Slow it down, then one more peak.' },
];

export const STAGES: Stage[] = [
  { id: 'foundry', name: 'Foundry', code: 'F', hours: '19:00—03:00', blurb: 'The old casting hall. Forty-metre roof, the headline sets, the loudest system on site.' },
  { id: 'tide', name: 'Tide', code: 'T', hours: '15:00—23:30', blurb: 'Open air on the quay. Sunset sets with the water behind the booth.' },
  { id: 'hangar', name: 'Hangar', code: 'H', hours: '23:00—06:00', blurb: 'A pitch-dark boat shed for the long night: techno, electro, no phones on the floor.' },
  { id: 'greenhouse', name: 'Greenhouse', code: 'G', hours: '12:00—21:00', blurb: 'A glass palm house turned day stage. House, ambient and records you have never heard.' },
];

const a = (
  slug: string,
  name: string,
  from: string,
  genres: string[],
  bpm: [number, number],
  tier: Tier,
  day: DayId,
  stage: StageId,
  start: string,
  end: string,
  bio: string,
  expect: string,
): Artist => ({ slug, name, from, genres, bpm, tier, day, stage, start, end, bio, expect });

export const ARTISTS: Artist[] = [
  // ── Friday ───────────────────────────────────────────────────────────────
  a('pale-orchard', 'Pale Orchard', 'Ghent', ['ambient', 'downtempo'], [82, 100], 'support', 'fri', 'greenhouse', '12:00', '14:30',
    'A duo who record field sounds in orchards at dawn and fold them into slow, glassy loops.', 'Birdsong under the kick drum, and a very gentle first hour.'),
  a('juno-ferrant', 'Juno Ferrant', 'Marseille', ['deep house', 'jazz'], [116, 122], 'support', 'fri', 'greenhouse', '14:30', '17:30',
    'Plays house records the way a pianist plays standards: long blends, warm chords, nothing rushed.', 'Rhodes chords and a crowd that is still deciding to dance.'),
  a('moss-and-mirror', 'Moss & Mirror', 'Bristol', ['dub', 'house'], [118, 124], 'feature', 'fri', 'greenhouse', '17:30', '21:00',
    'Live dub mixing over house grooves, every echo thrown by hand on an old tape delay.', 'Basslines that move the glass panes.'),
  a('kasia-brel', 'Kasia Brel', 'Kraków', ['breaks', 'electro'], [128, 134], 'support', 'fri', 'tide', '15:00', '17:30',
    'A breakbeat obsessive with a crate of 2-step and electro twelves and no fear of a hard cut.', 'Chopped breaks in full sun.'),
  a('delta-rue', 'Delta Rue', 'New Orleans', ['disco', 'boogie'], [112, 120], 'support', 'fri', 'tide', '17:30', '20:00',
    'Edits brass-band records into disco weapons and plays them with a grin.', 'Horns, handclaps and the first big singalong.'),
  a('tamsin-oyelaran', 'Tamsin Oyelaran', 'Lagos', ['afro house', 'percussion'], [120, 126], 'feature', 'fri', 'tide', '20:00', '23:30',
    'Builds sets around a live percussionist, so no two nights ever run the same way.', 'Talking drums at sunset, then a long climb.'),
  a('rook-halvorsen', 'Rook Halvorsen', 'Bergen', ['melodic techno'], [124, 128], 'support', 'fri', 'foundry', '19:00', '21:30',
    'Long, patient arpeggios that start in a whisper and end in the rafters.', 'The Foundry wakes up slowly.'),
  a('siren-unit', 'Siren Unit', 'Leeds', ['electro', 'acid'], [130, 136], 'feature', 'fri', 'foundry', '21:30', '00:00',
    'Three synths, one drum machine, no laptop. Every set is improvised from a single acid line.', 'A 303 that never stops squelching.'),
  a('nova-kairo', 'NOVA KAIRO', 'Cairo / Berlin', ['techno', 'percussive'], [132, 140], 'headliner', 'fri', 'foundry', '00:00', '03:00',
    'Polyrhythmic techno built on Egyptian percussion and a sound system turned all the way up. Opening night, three hours.', 'The loudest three hours of the weekend, and the room will know it.'),
  a('grid-saint', 'Grid Saint', 'Rotterdam', ['hard techno'], [140, 148], 'support', 'fri', 'hangar', '23:00', '01:30',
    'Industrial textures and a strict four-on-the-floor; a favourite of late-night harbour raves.', 'Steel, smoke and a lot of kick drum.'),
  a('ossian-drae', 'Ossian Drae', 'Glasgow', ['techno', 'dub techno'], [128, 134], 'headliner', 'fri', 'hangar', '01:30', '04:00',
    'A dub-techno lifer whose chords seem to arrive from three rooms away. Rarely plays outside Scotland.', 'Fog, delay tails and nobody looking at their phone.'),
  a('low-fathom', 'Low Fathom', 'Reykjavík', ['ambient techno'], [120, 126], 'support', 'fri', 'hangar', '04:00', '06:00',
    'Plays the last hour of the night as a slow descent, from techno to tidewater.', 'The harbour turning blue through the shed doors.'),

  // ── Saturday ─────────────────────────────────────────────────────────────
  a('cassia-moon', 'Cassia Moon', 'Melbourne', ['balearic', 'ambient'], [96, 112], 'support', 'sat', 'greenhouse', '12:00', '14:30',
    'Collects sun-bleached Balearic records and plays them like a radio show.', 'Coffee in hand, guitars and synth pads.'),
  a('wren-ito', 'Wren Ito', 'Osaka', ['house', 'city pop'], [118, 124], 'support', 'sat', 'greenhouse', '14:30', '17:30',
    'Turns eighties city pop samples into bright, bouncing house cuts.', 'Glossy chords and the first proper heat of the day.'),
  a('ivo-lamberti', 'Ivo Lamberti', 'Turin', ['italo', 'disco'], [114, 122], 'feature', 'sat', 'greenhouse', '17:30', '21:00',
    'An Italo-disco archivist whose sets play like a lost night at a lakeside club.', 'Vocoder hooks and arms in the air.'),
  a('otto-varga', 'Otto Varga', 'Budapest', ['minimal', 'microhouse'], [122, 126], 'support', 'sat', 'tide', '15:00', '17:30',
    'Clicks, cuts and a sense of humour; minimal that actually moves.', 'Small sounds, big shuffle.'),
  a('amara-quell', 'Amara Quell', 'Nairobi', ['amapiano', 'house'], [110, 116], 'feature', 'sat', 'tide', '17:30', '20:00',
    'Log-drum basslines and gospel chords, mixed with a choir director\'s sense of timing.', 'The quay will bounce.'),
  a('mira-okonkwo-lind', 'Mira Okonkwo-Lind', 'Stockholm / Enugu', ['house', 'garage'], [124, 132], 'headliner', 'sat', 'tide', '20:00', '23:30',
    'Garage swing, Nordic synths and huge vocals. The Tide closing set everyone plans their Saturday around.', 'Sunset, then three and a half hours of hands in the air.'),
  a('basalt', 'Basalt', 'Lyon', ['techno', 'industrial'], [130, 136], 'support', 'sat', 'foundry', '19:00', '21:30',
    'A modular-synth trio whose kicks are tuned to the room before each show.', 'The hall rings like a struck bell.'),
  a('ferro-and-finch', 'Ferro & Finch', 'Manchester', ['breaks', 'rave'], [134, 142], 'feature', 'sat', 'foundry', '21:30', '00:00',
    'Two old friends playing back-to-back, all hoover synths and piano rave.', 'A history lesson you can dance to.'),
  a('the-glassworks', 'THE GLASSWORKS', 'Sheffield', ['live electronics', 'techno'], [126, 134], 'headliner', 'sat', 'foundry', '00:00', '03:00',
    'A five-piece live band of synths and drums, and the only act booked for every PULSE so far.', 'Live drums on techno, and the biggest crowd of the weekend.'),
  a('night-index', 'Night Index', 'Tbilisi', ['techno', 'hypnotic'], [128, 132], 'support', 'sat', 'hangar', '23:00', '01:30',
    'Hypnotic, looping techno that rewards anyone who stays for the full set.', 'One groove, rotated for two and a half hours.'),
  a('ultraviolet-choir', 'Ultraviolet Choir', 'Lisbon', ['electro', 'EBM'], [124, 130], 'feature', 'sat', 'hangar', '01:30', '04:00',
    'Electro and body music with a live vocalist who sings through a broken telephone.', 'Cold synths, warm crowd.'),
  a('kettle-sound-system', 'Kettle Sound System', 'London', ['jungle', 'drum & bass'], [168, 174], 'support', 'sat', 'hangar', '04:00', '06:00',
    'A jungle collective that brings its own MC and the fastest records on site.', 'Amen breaks at sunrise.'),

  // ── Sunday ───────────────────────────────────────────────────────────────
  a('sunday-paper-club', 'Sunday Paper Club', 'Copenhagen', ['jazz', 'broken beat'], [96, 118], 'support', 'sun', 'greenhouse', '12:00', '14:30',
    'A live quartet playing broken beat and jazz-funk for the morning after.', 'Brushes on the snare, slow recovery.'),
  a('neve-adair', 'Neve Adair', 'Dublin', ['deep house', 'soul'], [118, 122], 'feature', 'sun', 'greenhouse', '14:30', '17:30',
    'Soulful deep house with a vocalist\'s ear for a lyric.', 'Sing-along house under the glass.'),
  a('halcyon-field', 'HALCYON FIELD', 'Montréal', ['ambient', 'live'], [90, 124], 'headliner', 'sun', 'greenhouse', '17:30', '21:00',
    'A live ambient ensemble with a string section, closing the Greenhouse with a set written for this room.', 'Three and a half hours of slow light.'),
  a('coral-antenna', 'Coral Antenna', 'Valparaíso', ['cumbia', 'electronica'], [100, 112], 'support', 'sun', 'tide', '15:00', '17:30',
    'Digital cumbia with homemade antennas for synths; very loud, very fun.', 'The most cheerful bass on the quay.'),
  a('ines-kovac', 'Ines Kovač', 'Zagreb', ['house', 'tech house'], [124, 128], 'support', 'sun', 'tide', '17:30', '20:00',
    'Tight, rolling tech house played with the precision of a former drummer.', 'Every transition lands on the one.'),
  a('polaris-tape', 'Polaris Tape', 'Seoul', ['electro', 'synth-pop'], [116, 126], 'feature', 'sun', 'tide', '20:00', '23:30',
    'Synth-pop hooks in an electro frame, played live from four cassette decks.', 'Tape hiss and huge choruses.'),
  a('magnetic-mother', 'Magnetic Mother', 'Detroit', ['electro', 'techno'], [128, 134], 'support', 'sun', 'foundry', '19:00', '21:30',
    'Machine funk from a drum-machine collector with three hundred of them.', 'Clap, cowbell, repeat.'),
  a('dov-aster', 'Dov Aster', 'Tel Aviv', ['trance', 'progressive'], [134, 138], 'feature', 'sun', 'foundry', '21:30', '00:00',
    'Euphoric, unashamed trance with long breakdowns and a big finish.', 'The breakdown everyone waits for.'),
  a('velvet-static', 'VELVET STATIC', 'Paris', ['techno', 'electro'], [128, 136], 'headliner', 'sun', 'foundry', '00:00', '03:00',
    'Distorted, velvet-soft techno and the closing set of the weekend. They end with silence and a single synth line.', 'The last three hours of PULSE 2027.'),
  a('afterhours-atlas', 'Afterhours Atlas', 'Athens', ['minimal', 'deep tech'], [124, 128], 'support', 'sun', 'hangar', '23:00', '01:30',
    'A selector of rare minimal records with a cult following on the harbour circuit.', 'Deep, dry and very long blends.'),
  a('iron-lull', 'Iron Lull', 'Warsaw', ['techno', 'noise'], [130, 140], 'feature', 'sun', 'hangar', '01:30', '04:00',
    'Noise artist turned techno producer; the textures are harsh, the grooves are kind.', 'Grit that somehow feels warm.'),
  a('dawn-protocol', 'Dawn Protocol', 'Port Veyra', ['ambient', 'dub'], [80, 120], 'support', 'sun', 'hangar', '04:00', '06:00',
    'The local residents who close every PULSE, playing until the harbour cranes catch the sun.', 'The final sunrise, and the doors left open.'),
];

export const dayById = (id: DayId) => DAYS.find((d) => d.id === id)!;
export const stageById = (id: StageId) => STAGES.find((s) => s.id === id)!;
export const artistBySlug = (slug: string) => ARTISTS.find((x) => x.slug === slug);

/** Minutes from the start of the festival day (12:00). Times before 12:00 belong to the night. */
export function minutesFromNoon(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  const hour = h < 12 ? h + 24 : h;
  return (hour - 12) * 60 + m;
}

export const GRID_START = '12:00';
export const GRID_HOURS = 18; // 12:00 → 06:00
