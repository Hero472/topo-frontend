import { describe, expect, it } from "vitest";
import { checkName } from "./playerName";

describe("checkName", () => {
  it("accepts 2 to 20 characters, ignoring spaces around", () => {
    expect(checkName("Al")).toBeNull();
    expect(checkName("  Alice  ")).toBeNull();
    expect(checkName("a".repeat(20))).toBeNull();
  });

  it("names what is wrong", () => {
    expect(checkName(" A ")).toBe("too_short");
    expect(checkName("")).toBe("too_short");
    expect(checkName("a".repeat(21))).toBe("too_long");
  });
});
