import { describe, expect, it } from "vitest";
import { pileOf, sourceOf, targetId, targetOf } from "./stackIds";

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

  it("names the server's zones from the seat at the bottom", () => {
    expect(pileOf({ zone: "dealer" }, 0)).toBe("draw");
    expect(pileOf({ zone: "scale", scale: 2 }, 0)).toBe("center-3");
    expect(pileOf({ zone: "hand", seat: 1, index: 4 }, 1)).toBe("hand");
    expect(pileOf({ zone: "side", seat: 0, stack: 1 }, 1)).toBe("opponent-side-2");
    expect(pileOf({ zone: "personal", seat: 1 }, 0)).toBe("opponent-personal");
  });
});
