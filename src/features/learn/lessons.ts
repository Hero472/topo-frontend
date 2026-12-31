import type { Action, CardView } from "../../net";
import type { TranslationKeys } from "../../shared/i18n";
import { cards, type PracticeSetup } from "./practice";
import { ruleOf, TIPS, type Rule } from "./rules";

/** One thing Rex says, and what you do about it. Piles go by their ids on the table (see `stackIds.ts`). */
export type Step = { say: TranslationKeys } & (
  | { do: "look"; show: string[] }
  | { do: "tap"; pile: string }
  | { do: "draw" }
  /** Play the card worth `value` (King 13) from one pile to another. */
  | { do: "play"; from: string; value: number; to: string }
  /** Try a move the rules refuse, to see that they do. */
  | { do: "try"; from: string; value: number; to: string }
  /** Watch the opponent's turn, until yours comes. */
  | { do: "watch" }
  /** Play as you like, until you win. */
  | { do: "win" }
);

export interface Lesson {
  /** In the URL and the saved progress: don't change it. */
  id: string;
  title: TranslationKeys;
  /** The cards on its card in the Learn page. */
  picture: CardView[];
  /** Explained in full before the first step, and whenever you ask again. */
  rule: Rule;
  setup: PracticeSetup;
  /** What Rex does on his turns, after drawing. */
  opponentTurns?: Action[][];
  steps: Step[];
  /** What Rex says once it is done. */
  end: TranslationKeys;
}

const back: CardView = { deck: "red" };

/** In the order we suggest; any can be played at any time. */
export const LESSONS: readonly Lesson[] = [
  {
    id: "goal",
    title: "learn.lessons.goal.title",
    picture: [back, back, ...cards("6h")],
    rule: ruleOf("goal"),
    setup: {
      you: { hand: cards("4d 9s Jc* 7h 5s*"), personal: cards("6h 10c 3d* Qs 8d"), side: [cards("Qh 9d*"), cards("7c")] },
      opponent: { personal: cards("8s* 2c Jd 5h 9h 4s*"), side: [cards("10h*")] },
      scales: [cards("As 2h* 3c"), cards("Ad*")],
    },
    steps: [
      { say: "learn.lessons.goal.hello", do: "look", show: [] },
      { say: "learn.lessons.goal.hand", do: "look", show: ["hand"] },
      { say: "learn.lessons.goal.scales", do: "look", show: ["center-1", "center-2"] },
      { say: "learn.lessons.goal.side", do: "look", show: ["side-1", "side-2", "side-3", "side-4"] },
      { say: "learn.lessons.goal.personal", do: "tap", pile: "personal" },
    ],
    end: "learn.lessons.goal.end",
  },
  {
    id: "turn",
    title: "learn.lessons.turn.title",
    picture: [back, ...cards("5h 9s")],
    rule: ruleOf("turn"),
    setup: {
      // Three cards, so the first draw is of two; after the turn two are left, so the next is of three.
      you: { hand: cards("5h 6c* 9s"), personal: cards("Qs 3c 8d* 2h Jh*") },
      opponent: { hand: cards("7s 3d* Qh 10s"), personal: cards("2c* 9d 4h Jd* 6s") },
      scales: [cards("Ad 2s* 3s 4c")],
      // Yours, Rex's, and yours again. Neither of the first two fits, so the 9 is a card to store.
      draw: cards("Jc 10d* 4s* 8s 3h 6d"),
    },
    opponentTurns: [[{ type: "play_hand", hand_idx: 0, scale_idx: 0 }, { type: "move_to_side", hand_idx: 0, stack_idx: 0 }]],
    steps: [
      { say: "learn.lessons.turn.draw", do: "draw" },
      { say: "learn.lessons.turn.play", do: "play", from: "hand", value: 5, to: "center-1" },
      { say: "learn.lessons.turn.more", do: "play", from: "hand", value: 6, to: "center-1" },
      { say: "learn.lessons.turn.store", do: "play", from: "hand", value: 9, to: "side-1" },
      { say: "learn.lessons.turn.watch", do: "watch" },
      { say: "learn.lessons.turn.again", do: "draw" },
    ],
    end: "learn.lessons.turn.end",
  },
  {
    id: "scales",
    title: "learn.lessons.scales.title",
    picture: cards("As 2h* 3c"),
    rule: ruleOf("scales"),
    setup: {
      you: { hand: cards("9c Ah 2s* Jd"), personal: cards("8h Jc* 4s 10d Qh*") },
      opponent: { personal: cards("7s 5c* Jh 9h 3d* Qs") },
      scales: [cards("As 2h 3c* 4d 5s 6h* 7c 8s 9d* 10h")],
      draw: cards("Qc"),
    },
    steps: [
      { say: "learn.lessons.scales.draw", do: "draw" },
      { say: "learn.lessons.scales.ace", do: "play", from: "hand", value: 1, to: "center-2" },
      { say: "learn.lessons.scales.two", do: "play", from: "hand", value: 2, to: "center-2" },
      { say: "learn.lessons.scales.jack", do: "play", from: "hand", value: 11, to: "center-1" },
      { say: "learn.lessons.scales.queen", do: "play", from: "hand", value: 12, to: "center-1" },
    ],
    end: "learn.lessons.scales.end",
  },
  {
    id: "pile",
    title: "learn.lessons.pile.title",
    picture: [back, ...cards("4h")],
    rule: ruleOf("pile"),
    setup: {
      // Two cards left in the hand, so it runs out within the turn.
      you: { hand: cards("5s* 8d"), personal: cards("4h 7c* 10d 2s Jh 9c*") },
      opponent: { personal: cards("Jd 6s* 3h 9d Qc") },
      scales: [cards("Ah 2c* 3s"), cards("Ac* 2d 3d* 4s 5h* 6c")],
      draw: cards("Jc 3c 10s* 6h Qd*"),
      drawn: true,
    },
    steps: [
      { say: "learn.lessons.pile.top", do: "play", from: "personal", value: 4, to: "center-1" },
      { say: "learn.lessons.pile.next", do: "play", from: "personal", value: 7, to: "center-2" },
      { say: "learn.lessons.pile.hand", do: "play", from: "hand", value: 5, to: "center-1" },
      { say: "learn.lessons.pile.last", do: "play", from: "hand", value: 8, to: "center-2" },
    ],
    end: "learn.lessons.pile.end",
  },
  {
    id: "side",
    title: "learn.lessons.side.title",
    picture: cards("Jd* 9c 6s"),
    rule: ruleOf("side"),
    setup: {
      you: { hand: cards("9h Jc* 10d Qh"), personal: cards("10h 2c Js 4h* 9c"), side: [cards("7d 6s")] },
      opponent: { hand: cards("5d 10c* 9s 3s* Jh"), personal: cards("Qd 7h 2s* 6c") },
      scales: [cards("As* 2h 3d 4c")],
      // Yours, Rex's, and yours again. None of them fits, so nothing distracts from the 6 and the 7.
      draw: cards("9d* 8s Qc"),
    },
    opponentTurns: [[{ type: "play_hand", hand_idx: 0, scale_idx: 0 }, { type: "move_to_side", hand_idx: 0, stack_idx: 0 }]],
    steps: [
      { say: "learn.lessons.side.draw", do: "draw" },
      { say: "learn.lessons.side.store", do: "play", from: "hand", value: 11, to: "side-2" },
      { say: "learn.lessons.side.watch", do: "watch" },
      { say: "learn.lessons.side.again", do: "draw" },
      { say: "learn.lessons.side.use", do: "play", from: "side-1", value: 6, to: "center-1" },
      { say: "learn.lessons.side.under", do: "play", from: "side-1", value: 7, to: "center-1" },
    ],
    end: "learn.lessons.side.end",
  },
  {
    id: "kings",
    title: "learn.lessons.kings.title",
    picture: cards("3c Kh 5s*"),
    rule: ruleOf("kings"),
    setup: {
      you: { hand: cards("9s Kh 5c* Ks* Jd"), personal: cards("Kc 8c 3h* Qs 10h 6d*") },
      opponent: { personal: cards("9d 2h 7s* Jc 4c") },
      scales: [cards("Ad 2s* 3c")],
      drawn: true,
    },
    steps: [
      { say: "learn.lessons.kings.gap", do: "play", from: "hand", value: 13, to: "center-1" },
      { say: "learn.lessons.kings.try", do: "try", from: "hand", value: 13, to: "center-1" },
      { say: "learn.lessons.kings.between", do: "play", from: "hand", value: 5, to: "center-1" },
      { say: "learn.lessons.kings.again", do: "play", from: "hand", value: 13, to: "center-1" },
      { say: "learn.lessons.kings.pile", do: "play", from: "personal", value: 13, to: "side-1" },
    ],
    end: "learn.lessons.kings.end",
  },
  {
    id: "win",
    title: "learn.lessons.win.title",
    picture: cards("9c"),
    rule: ruleOf("win"),
    setup: {
      you: { hand: cards("5s 9c"), personal: cards("4c*"), side: [cards("Jh 10d*")] },
      opponent: { personal: cards("8h 3d Qs* 7d"), side: [cards("10h 8s*"), cards("Jd")] },
      scales: [cards("Ah 2c* 3s")],
      drawn: true,
    },
    steps: [
      { say: "learn.lessons.win.pile", do: "play", from: "personal", value: 4, to: "center-1" },
      { say: "learn.lessons.win.hand", do: "play", from: "hand", value: 5, to: "center-1" },
      { say: "learn.lessons.win.last", do: "play", from: "hand", value: 9, to: "side-2" },
    ],
    end: "learn.lessons.win.end",
  },
  {
    id: "tips",
    title: "learn.lessons.tips.title",
    picture: cards("10s Kh 2d*"),
    rule: TIPS,
    setup: {
      // Everything goes on a scale except the 9: the last card, for a side stack.
      you: { hand: cards("5h 9c 2d* 3s"), personal: cards("4c* 6d") },
      opponent: { personal: cards("8h 3d Qs* 7d"), side: [cards("10h 8s*"), cards("Jd")] },
      scales: [cards("Ah"), cards("As 2c 3h* 4s 5c 6h 7s* 8d 9h* 10s")],
      draw: cards("Jc*"),
    },
    steps: [{ say: "learn.lessons.tips.play", do: "win" }],
    end: "learn.lessons.tips.end",
  },
];

/** The lesson to play next: the first one not finished, or the first of all. */
export function nextLesson(finished: ReadonlySet<string>): Lesson {
  return LESSONS.find((lesson) => !finished.has(lesson.id)) ?? LESSONS[0];
}

/** The lesson after this one, if there is one. */
export function lessonAfter(lesson: Lesson): Lesson | null {
  return LESSONS[LESSONS.indexOf(lesson) + 1] ?? null;
}
