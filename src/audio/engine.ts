/**
 * A self-synthesised festival loop: every sound is generated in Web Audio (oscillators, noise,
 * filters). No samples, no network. Created lazily on the first explicit PLAY so nothing ever
 * autoplays and no AudioContext exists before a user gesture.
 *
 * The loop is 8 bars at 126 BPM: kick, offbeat hats, clap on 2 and 4, a rolling acid-ish bass
 * line and a slow minor pad. A lookahead scheduler (setInterval + AudioContext time) keeps the
 * timing sample-accurate even when the main thread is busy.
 */

export type EngineState = 'idle' | 'playing' | 'muted';

const BPM = 126;
const STEP = 60 / BPM / 4; // a 16th note in seconds
const STEPS = 16 * 8; // 8 bars
const LOOKAHEAD = 0.12; // seconds scheduled ahead
const TICK_MS = 25;

// A minor: A1 bass root, with a short movement every two bars.
const BASS_ROOTS = [33, 33, 36, 31]; // MIDI notes per 2-bar block: A1, A1, C2, G1
const BASS_PATTERN = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0]; // 16ths with a note
const BASS_OCT = [0, 0, 12, 0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 12, 0, 0];
const PAD_CHORDS = [
  [57, 60, 64, 67], // Am7
  [57, 60, 64, 67],
  [60, 64, 67, 71], // Cmaj7
  [55, 59, 62, 65], // G7
];

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);

export class PulseEngine extends EventTarget {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private bus!: GainNode;
  private comp!: DynamicsCompressorNode;
  private analyser!: AnalyserNode;
  private noise!: AudioBuffer;
  private timer = 0;
  private step = 0;
  private nextTime = 0;
  private freq: Uint8Array<ArrayBuffer> = new Uint8Array(0);
  private wave: Uint8Array<ArrayBuffer> = new Uint8Array(0);
  /** Time of the most recent kick, for visuals that want the downbeat. */
  lastKick = -1;
  state: EngineState = 'idle';

  get audioTime() {
    return this.ctx?.currentTime ?? 0;
  }

  get bpm() {
    return BPM;
  }

  private build() {
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.bus = ctx.createGain();
    this.bus.gain.value = 0.9;

    // Gentle glue: a compressor so overlapping voices never clip.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.18;
    this.comp = comp;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.82;
    this.freq = new Uint8Array(this.analyser.frequencyBinCount);
    this.wave = new Uint8Array(this.analyser.fftSize);

    // The analyser sits before the mute gain, so visuals keep moving while muted.
    this.bus.connect(comp).connect(this.analyser);
    this.analyser.connect(this.master).connect(ctx.destination);

    const len = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  async play() {
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    if (ctx.state !== 'running') await ctx.resume();
    if (!this.timer) {
      this.step = 0;
      this.nextTime = ctx.currentTime + 0.06;
      this.timer = window.setInterval(() => this.schedule(), TICK_MS);
    }
    this.fade(0.8);
    this.set('playing');
  }

  mute() {
    if (this.state !== 'playing') return;
    this.fade(0);
    this.set('muted');
  }

  unmute() {
    if (this.state !== 'muted') return;
    this.fade(0.8);
    this.set('playing');
  }

  async stop() {
    if (!this.ctx) return;
    this.fade(0);
    window.clearInterval(this.timer);
    this.timer = 0;
    this.set('idle');
    // Voices already scheduled (the pad rings for seconds) go with the old bus, so a quick
    // restart never layers the previous chord under the new one.
    const old = this.bus;
    this.bus = this.ctx.createGain();
    this.bus.gain.value = 0.9;
    this.bus.connect(this.comp);
    setTimeout(() => old.disconnect(), 200);
    await new Promise((r) => setTimeout(r, 180));
    if (this.state === 'idle') await this.ctx.suspend();
  }

  /** Frequency bins (0–255), or null when nothing is running. */
  spectrum(): Uint8Array | null {
    if (!this.ctx || this.state === 'idle') return null;
    this.analyser.getByteFrequencyData(this.freq);
    return this.freq;
  }

  waveform(): Uint8Array | null {
    if (!this.ctx || this.state === 'idle') return null;
    this.analyser.getByteTimeDomainData(this.wave);
    return this.wave;
  }

  private set(s: EngineState) {
    this.state = s;
    this.dispatchEvent(new CustomEvent('state', { detail: s }));
  }

  private fade(to: number) {
    const ctx = this.ctx!;
    const g = this.master.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(to, ctx.currentTime + 0.15);
  }

  private schedule() {
    const ctx = this.ctx!;
    while (this.nextTime < ctx.currentTime + LOOKAHEAD) {
      this.voice(this.step, this.nextTime);
      this.nextTime += STEP;
      this.step = (this.step + 1) % STEPS;
    }
  }

  private voice(step: number, t: number) {
    const s16 = step % 16;
    const bar = Math.floor(step / 16);
    const block = Math.floor(bar / 2);
    // Bar 8 drops the kick for the last beat: a tiny fill before the loop turns over.
    const fill = bar === 7 && s16 >= 12;

    if (s16 % 4 === 0 && !fill) {
      this.kick(t);
      this.lastKick = t;
    }
    if (s16 % 4 === 2) this.hat(t, 0.11, 0.05);
    else if (s16 % 2 === 1 && bar % 2 === 1) this.hat(t, 0.035, 0.02);
    if (s16 === 4 || s16 === 12) this.clap(t);
    if (fill && s16 % 2 === 0) this.clap(t, 0.5);

    if (BASS_PATTERN[s16]) this.bass(t, mtof(BASS_ROOTS[block] + BASS_OCT[s16]), s16);
    if (step % 32 === 0) this.pad(t, PAD_CHORDS[block]);
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.45);
  }

  private noiseBurst(t: number, dur: number, type: BiquadFilterType, freq: number, q: number, gain: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(f).connect(g).connect(this.bus);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  private hat(t: number, gain: number, dur: number) {
    this.noiseBurst(t, dur, 'highpass', 8200, 0.7, gain);
  }

  private clap(t: number, scale = 1) {
    // Three tiny bursts a few ms apart read as hands, not a snare.
    for (let i = 0; i < 3; i++) this.noiseBurst(t + i * 0.011, 0.05, 'bandpass', 1500, 1.1, 0.32 * scale);
    this.noiseBurst(t + 0.03, 0.2, 'bandpass', 1300, 0.9, 0.16 * scale);
  }

  private bass(t: number, hz: number, s16: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = hz;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 9;
    // Filter opens a little wider on the accented 16ths for a rolling, acid-adjacent line.
    const peak = s16 % 4 === 3 ? 1900 : 900;
    f.frequency.setValueAtTime(peak, t);
    f.frequency.exponentialRampToValueAtTime(180, t + 0.16);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t + STEP * 1.8);
    o.connect(f).connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + STEP * 2);
  }

  private pad(t: number, notes: number[]) {
    const ctx = this.ctx!;
    const dur = STEP * 32;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(500, t);
    f.frequency.linearRampToValueAtTime(1600, t + dur * 0.5);
    f.frequency.linearRampToValueAtTime(600, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.9);
    g.gain.setValueAtTime(0.045, t + dur - 0.6);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    f.connect(g).connect(this.bus);
    for (const n of notes) {
      for (const detune of [-7, 7]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = mtof(n);
        o.detune.value = detune;
        o.connect(f);
        o.start(t);
        o.stop(t + dur + 0.05);
      }
    }
  }
}

/** One engine per page, shared by every visual that wants to listen. */
export const engine = new PulseEngine();
