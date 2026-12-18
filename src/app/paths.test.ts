import { describe, expect, it } from "vitest";
import { keyFromHash, parseInvite, paths } from "./paths";

describe("paths", () => {
  it("puts the key after #", () => {
    expect(paths.invite("xk7m2p", "s3cr/t")).toBe("/join/xk7m2p#k=s3cr%2Ft");
    expect(paths.table("xk7m2p")).toBe("/table/xk7m2p");
  });

  it("reads the key back", () => {
    expect(keyFromHash("#k=s3cr%2Ft")).toBe("s3cr/t");
    expect(keyFromHash("")).toBeUndefined();
    expect(keyFromHash("#k=")).toBeUndefined();
  });
});

describe("parseInvite", () => {
  it("accepts a code however it is typed", () => {
    expect(parseInvite("XK7 M2P")).toEqual({ code: "xk7m2p" });
    expect(parseInvite(" xk7-m2p ")).toEqual({ code: "xk7m2p" });
  });

  it("accepts a whole invite link, with or without a key", () => {
    expect(parseInvite("https://playtopo.cl/join/XK7M2P#k=abc")).toEqual({ code: "xk7m2p", key: "abc" });
    expect(parseInvite("playtopo.cl/join/xk7m2p")).toEqual({ code: "xk7m2p" });
  });

  it("refuses anything else", () => {
    expect(parseInvite("")).toBeNull();
    expect(parseInvite("ab")).toBeNull();
    expect(parseInvite("hello world!")).toBeNull();
  });
});
