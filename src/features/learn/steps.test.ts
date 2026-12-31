import { describe, expect, it } from "vitest";
import { boardOf, currentGame, turnStep, type GameView, type RoomClient } from "../../net";
import { en, es, pt } from "./testTexts";
import { findMove, legalMoves, type Move, type Source } from "../game/rules/moves";
import { sourceOf, targetOf } from "../game/play/stackIds";
import { LESSONS, lessonAfter, nextLesson, type Lesson, type Step } from "./lessons";
import { PracticeRoom, YOU } from "./practice";
import { completes, isCued, isStepCard, whyNot } from "./steps";

async function sit(lesson: Lesson) {
  const client = new PracticeRoom({ setup: lesson.setup, opponentTurns: lesson.opponentTurns, paceMs: 0 }).createClient();
  client.connect();
  await new Promise((resolve) => setTimeout(resolve, 0));
  return client;
}

function table(client: RoomClient): GameView {
  const game = currentGame(client.getState());
  if (!game) throw new Error("not playing");
  return game;
}

/** Does what a step asks, the way the table would. */
async function follow(client: RoomClient, step: Step): Promise<void> {
  if (step.do === "draw") return client.draw();
  if (step.do === "win") return win(client);
  if (step.do === "watch") {
    for (let i = 0; i < 50 && turnStep(client.getState()) === "wait"; i++) await new Promise((resolve) => setTimeout(resolve, 1));
    return;
  }
  if (step.do === "try") {
    const game = table(client);
    const index = boardOf(game, YOU)!.hand.findIndex((_, i) => isStepCard(step, game, "hand", i));
    expect(step.from, "only a hand card can be tried").toBe("hand");
    expect(index).toBeGreaterThanOrEqual(0);
    expect(findMove(game, boardOf(game, YOU)!, { from: "hand", index }, targetOf(step.to)!), "it is refused").toBeNull();
    return;
  }
  if (step.do !== "play") return;
  const game = table(client);
  const board = boardOf(game, YOU)!;
  const count = step.from === "hand" ? board.hand.length : 1;
  const index = Array.from({ length: count }, (_, i) => i).find((i) => isStepCard(step, game, step.from, i));
  expect(index, `${step.say}: the card is there`).toBeDefined();
  const move = findMove(game, board, sourceOf(step.from, index!)!, targetOf(step.to)!);
  expect(move, `${step.say}: the rules allow it`).not.toBeNull();
  return client.play(move!.action);
}

/** Wins in one turn: every card that fits goes on a scale, the last one on a side stack. */
async function win(client: RoomClient): Promise<void> {
  await client.draw();
  for (let i = 0; i < 20; i++) {
    const game = table(client);
    const board = boardOf(game, YOU)!;
    const sources: Source[] = [{ from: "personal" }, ...board.hand.map((_, index): Source => ({ from: "hand", index }))];
    const moves: Move[] = sources.flatMap((source) => legalMoves(game, board, source));
    const move = moves.find((m) => m.target.to === "scale") ?? moves.find((m) => m.wins);
    expect(move, "there is a way on").toBeDefined();
    await client.play(move!.action);
    if (move!.wins) return;
  }
}

describe.each(LESSONS)("lesson $id", (lesson) => {
  it("can be played to the end by doing what Rex says", async () => {
    const client = await sit(lesson);
    let at = 0;
    client.onEvent((event) => {
      if (completes(lesson.steps[at], event)) at += 1;
    });
    for (const [i, step] of lesson.steps.entries()) {
      expect(at).toBe(i);
      await follow(client, step);
      if (step.do === "look" || step.do === "tap" || step.do === "try") at += 1;
    }
    expect(at).toBe(lesson.steps.length);
  });

  it("says one short thing at a time, in every language", () => {
    for (const texts of [en, es, pt]) {
      // Next to a button there is less room. Both limits fit a 360 px phone.
      const said = [...lesson.steps.map((step) => ({ key: step.say, most: step.do === "look" ? 55 : 75 })), { key: lesson.end, most: 55 }, { key: "learn.playFailed", most: 55 }, { key: "learn.lessons.tips.again", most: 75 }];
      for (const { key, most } of said) expect(texts(key).length, `${key}: "${texts(key)}"`).toBeLessThanOrEqual(most);
    }
  });
});

it("explains a different rule before each lesson", () => {
  expect(new Set(LESSONS.map((lesson) => lesson.rule.id)).size).toBe(LESSONS.length);
});

describe("the lesson on turns", () => {
  it("draws up to five cards, as Rex says", async () => {
    const client = await sit(LESSONS.find((lesson) => lesson.id === "turn")!);
    const held = () => boardOf(table(client), YOU)!.hand.length;
    const { steps } = LESSONS.find((lesson) => lesson.id === "turn")!;
    expect(held()).toBe(3);
    await follow(client, steps[0]);
    expect(held()).toBe(5);
    for (const step of steps.slice(1, -1)) await follow(client, step);
    expect(held()).toBe(2);
    await follow(client, steps.at(-1)!);
    expect(held()).toBe(5);
  });
});

describe("steps", () => {
  const scales = LESSONS.find((lesson) => lesson.id === "scales")!;

  it("point at the right card, and explain the others", async () => {
    const client = await sit(scales);
    const [draw, ace, two] = scales.steps;
    expect(whyNot(draw, table(client), "hand", 1)).toEqual({ say: "learn.no.draw" });
    await client.draw();
    // The hand: 9 A 2 J Q
    const game = table(client);
    expect(isCued(ace, game, "hand", 1)).toBe(true);
    expect(isCued(ace, game, "hand", 0)).toBe(false);
    expect(whyNot(ace, game, "hand", 0)).toEqual({ say: "learn.no.needs", card: "9", below: "8" });
    expect(whyNot(ace, game, "personal", 4)).toEqual({ say: "learn.no.needs", card: "8", below: "7" });
    expect(whyNot(two, game, "hand", 1)).toEqual({ say: "learn.no.glow" });
  });

  it("point at whole piles on the tour", () => {
    const step: Step = { say: "learn.lessons.goal.side", do: "look", show: ["side-1", "hand"] };
    const game = { boards: [] } as unknown as GameView;
    expect(isCued(step, game, "side-1", null)).toBe(true);
    expect(isCued(step, game, "side-2", null)).toBe(false);
    expect(isCued(step, game, "hand", 3)).toBe(true);
    expect(isCued(undefined, game, "hand", 3)).toBe(false);
  });
});

describe("the game to win", () => {
  it("explains a card of the personal pile that can't go yet, and the draw", async () => {
    const lesson = LESSONS.find((l) => l.id === "tips")!;
    const client = await sit(lesson);
    const [step] = lesson.steps;
    expect(whyNot(step, table(client), "personal", 1, true)).toEqual({ say: "learn.no.draw" });
    await client.draw();
    expect(whyNot(step, table(client), "personal", 1)).toEqual({ say: "learn.no.needs", card: "4", below: "3" });
  });
});

describe("the order of lessons", () => {
  it("goes on with the first one not finished", () => {
    expect(nextLesson(new Set()).id).toBe("goal");
    expect(nextLesson(new Set(["goal"])).id).toBe("turn");
    expect(nextLesson(new Set(LESSONS.map((l) => l.id)))).toBe(LESSONS[0]);
    expect(lessonAfter(LESSONS[0])).toBe(LESSONS[1]);
    expect(lessonAfter(LESSONS.at(-1)!)).toBeNull();
  });
});
