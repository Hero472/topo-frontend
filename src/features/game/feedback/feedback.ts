import { canVibrate, useFeedbackSettings } from "./settings";
import { schedule, type Moment } from "./sounds";

/**
 * In ms: vibrate, pause, vibrate... Phone motors hardly start in under 20 ms,
 * so even the lightest is longer than that.
 */
const vibrations: Record<Moment, number[]> = {
  pick: [25],
  hover: [22],
  draw: [30],
  place: [55],
  theirs: [30],
  refused: [50, 60, 50],
  yourTurn: [90, 80, 140],
  hurry: [45],
  completed: [50, 50, 50, 50, 160],
  win: [80, 60, 80, 60, 80, 60, 300],
  lose: [250],
};

/** The same moment twice within this time, in ms, counts once. */
const REPEAT_MS = 60;
const last = new Map<Moment, number>();

/** The vibration going on: how long it is, and when it ends. */
let current = { length: 0, until: 0 };

let audio: AudioContext | null = null;

/** Browsers keep a page silent until it is touched: call this from a tap or a key press. */
export function unlockAudio(): void {
  if (!useFeedbackSettings.getState().sound) return;
  audio ??= new AudioContext();
  // Also after a call or a screen lock has paused it.
  if (audio.state !== "running") audio.resume().catch(() => {});
}

/** Makes a moment heard and felt, as far as the device and the player's settings allow. */
export function feedback(moment: Moment): void {
  const now = performance.now();
  if (now - (last.get(moment) ?? -Infinity) < REPEAT_MS) return;
  last.set(moment, now);

  const { sound, vibration } = useFeedbackSettings.getState();
  if (sound && audio?.state === "running") schedule(audio, moment, audio.currentTime);
  if (vibration && canVibrate()) vibrate(vibrations[moment], now);
}

/** A new vibration stops the one before it, so a card landing must not cut "your turn" short. */
function vibrate(pattern: number[], now: number): void {
  const length = pattern.reduce((sum, ms) => sum + ms, 0);
  if (now < current.until && length < current.length) return;
  current = { length, until: now + length };
  navigator.vibrate(pattern);
}
