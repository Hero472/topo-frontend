import { describe, expect, it } from "vitest";
import { sourceOf, targetId, targetOf } from "./stackIds";

describe("stack ids", () => {
  it("reads your piles as sources", () => {
    expect(sourceOf("hand", 3)).toEqual({ from: "hand", index: 3 });
    expect(sourceOf("personal", 0)).toEqual({ from: "personal" });
    expect(sourceOf("side-2", 4)).toEqual({ from: "side", stack: 1 });
  });

  it("never moves from the opponent's piles, the scales or the draw pile", () => {
    for (const id of ["opponent-hand", "opponent-personal", "opponent-side-1", "center-1", "draw", "side-0", "side-x"]) {
      expect(sourceOf(id, 0)).toBeNull();
    }
  });

  it("reads scales and your side stacks as targets, and back", () => {
    expect(targetOf("center-8")).toEqual({ to: "scale", index: 7 });
    expect(targetOf("side-4")).toEqual({ to: "side", stack: 3 });
    expect(targetOf("hand")).toBeNull();
    expect(targetOf("opponent-side-1")).toBeNull();
    expect(targetId({ to: "scale", index: 0 })).toBe("center-1");
    expect(targetId({ to: "side", stack: 2 })).toBe("side-3");
  });
});
