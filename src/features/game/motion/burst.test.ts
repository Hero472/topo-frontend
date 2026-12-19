import { expect, it } from "vitest";
import { makeBurst } from "./burst";

const endOf = (keyframes: Keyframe[]) => Number(/, (-?[\d.]+)px/.exec(String(keyframes.at(-1)!.transform))![1]);

it("throws every card up, and all the way off a screen of any size", () => {
  for (const [height, top] of [[300, 10], [844, 600], [1440, 1100]]) {
    const cards = makeBurst({ left: 100, top, width: 60, height: 120 }, 20, height);
    expect(cards).toHaveLength(20);
    for (const { keyframes, delay, duration } of cards) {
      expect(String(keyframes[1].transform)).toMatch(/, -/);
      expect(top + endOf(keyframes)).toBeGreaterThan(height);
      // Over before the result comes.
      expect(delay + duration).toBeLessThan(2240);
    }
  }
});
