/** The moments at the table you can hear and feel. */
export type Moment =
  | "pick" // a card picked up
  | "hover" // a dragged card over a pile it can go to
  | "draw"
  | "place" // your card landed
  | "theirs" // the opponent's card landed
  | "refused"
  | "yourTurn"
  | "hurry" // one of the last seconds of your turn
  | "completed" // a scale
  | "win"
  | "lose";

// The sounds are made here rather than downloaded: card noises are bursts of
// filtered noise, the rest are short plucked notes.

const noises = new WeakMap<BaseAudioContext, AudioBuffer>();

function noiseOf(ctx: BaseAudioContext): AudioBuffer {
  let buffer = noises.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noises.set(ctx, buffer);
  }
  return buffer;
}

/** Rises to `volume` in `attack` seconds, then fades out by `length`. */
function envelope(ctx: BaseAudioContext, at: number, volume: number, attack: number, length: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(ctx.destination);
  return gain;
}

/** Paper: noise around a pitch that slides from `from` to `to` Hz. */
function paper(ctx: BaseAudioContext, at: number, from: number, to: number, volume: number, attack: number, length: number) {
  const source = ctx.createBufferSource();
  source.buffer = noiseOf(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  source.connect(filter).connect(envelope(ctx, at, volume, attack, length));
  source.start(at);
  source.stop(at + length);
}

function note(ctx: BaseAudioContext, at: number, from: number, to: number, volume: number, length: number, type: OscillatorType = "triangle") {
  const source = ctx.createOscillator();
  source.type = type;
  source.frequency.setValueAtTime(from, at);
  source.frequency.exponentialRampToValueAtTime(to, at + length);
  source.connect(envelope(ctx, at, volume, 0.006, length));
  source.start(at);
  source.stop(at + length);
}

const tune = (ctx: BaseAudioContext, at: number, pitches: number[], step: number, volume: number) =>
  pitches.forEach((hz, i) => note(ctx, at + i * step, hz, hz, volume, 0.35));

/** A card put down: the slap of the paper and the table under it. */
function slap(ctx: BaseAudioContext, at: number, volume: number) {
  paper(ctx, at, 2600, 900, volume, 0.002, 0.09);
  note(ctx, at, 170, 70, volume * 0.8, 0.12, "sine");
}

const sounds: Record<Moment, (ctx: BaseAudioContext, at: number) => void> = {
  pick: (ctx, at) => paper(ctx, at, 1800, 3600, 0.6, 0.015, 0.08),
  hover: (ctx, at) => note(ctx, at, 880, 880, 0.06, 0.05),
  draw: (ctx, at) => paper(ctx, at, 1200, 4200, 0.8, 0.06, 0.2),
  place: (ctx, at) => slap(ctx, at, 0.6),
  theirs: (ctx, at) => slap(ctx, at, 0.35),
  refused: (ctx, at) => {
    note(ctx, at, 190, 150, 0.3, 0.1);
    note(ctx, at + 0.11, 150, 110, 0.3, 0.14);
  },
  yourTurn: (ctx, at) => tune(ctx, at, [587, 880], 0.12, 0.25),
  hurry: (ctx, at) => note(ctx, at, 1200, 1000, 0.2, 0.06),
  completed: (ctx, at) => tune(ctx, at, [523, 659, 784, 1047], 0.08, 0.22),
  win: (ctx, at) => tune(ctx, at, [523, 659, 784, 1047, 784, 1047], 0.13, 0.28),
  lose: (ctx, at) => tune(ctx, at, [440, 392, 330, 262], 0.18, 0.22),
};

/** Plays a moment's sound on `ctx`, `at` seconds on its clock. */
export const schedule = (ctx: BaseAudioContext, moment: Moment, at: number) => sounds[moment](ctx, at);

export const moments = Object.keys(sounds) as Moment[];
