import { describe, expect, it } from "vitest";
import { FULL_STEP, MIN_STEP, fanGap, fanStep } from "./fanStep";

describe("fanStep", () => {
  it("shows whole corners while the fan fits", () => {
    expect(fanStep(1, 200)).toBe(FULL_STEP);
    expect(fanStep(4, 200)).toBe(FULL_STEP);
  });

  it("closes up a longer fan to stay within its spread", () => {
    expect(fanStep(6, 200)).toBe(40);
  });

  it("never closes up so far that a rank is hidden", () => {
    expect(fanStep(12, 200)).toBe(MIN_STEP);
  });
});

describe("fanGap", () => {
  it("closes up to the smallest step that shows a rank", () => {
    expect(fanGap(4, 200)).toBe("calc(48cqw - 20cqw * var(--squeeze, 0))");
  });
});
