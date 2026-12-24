import type { TranslationKeys } from "../../shared/i18n";
import { cards, type PracticeSetup } from "./practice";

/** One thing Rex says, and what you do about it. Piles go by their ids on the table (see `stackIds.ts`). */
export type Step = { say: TranslationKeys } & (
  | { do: "look"; show: string[] }
  | { do: "tap"; pile: string }
  | { do: "draw" }
  /** Play the card worth `value` (King 13) from one pile to another. */
  | { do: "play"; from: string; value: number; to: string }
);

export interface Lesson {
  /** In the URL and the saved progress: don't change it. */
  id: string;
  title: TranslationKeys;
  setup: PracticeSetup;
  steps: Step[];
  /** What Rex says once it is done. */
  end: TranslationKeys;
}

/** In the order we suggest; any can be played at any time. */
export const LESSONS: readonly Lesson[] = [
  {
    id: "goal",
    title: "learn.lessons.goal.title",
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
    id: "scales",
    title: "learn.lessons.scales.title",
    setup: {
      you: { hand: cards("9c Ah 6d 2s*"), personal: cards("8h Jc* 4s 10d Qh*") },
      opponent: { personal: cards("7s 5c* Jd 9h 3d* Qs") },
      draw: cards("3c"),
    },
    steps: [
      { say: "learn.lessons.scales.draw", do: "draw" },
      { say: "learn.lessons.scales.ace", do: "play", from: "hand", value: 1, to: "center-1" },
      { say: "learn.lessons.scales.two", do: "play", from: "hand", value: 2, to: "center-1" },
      { say: "learn.lessons.scales.three", do: "play", from: "hand", value: 3, to: "center-1" },
    ],
    end: "learn.lessons.scales.end",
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
