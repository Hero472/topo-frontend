import { describe, expect, it } from "vitest";
import { FULL_STEP, MIN_STEP, fanStep } from "./fanStep";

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
