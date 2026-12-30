import { expect, it } from "vitest";
import { googleError, googleLoginAddress, googleResult } from "./google";

it("reads how the visit to Google ended", () => {
  expect(googleResult("#status=registered")).toEqual({ status: "registered" });
  expect(googleResult("#status=error&code=account_exists")).toEqual({ status: "error", code: "account_exists" });
  expect(googleResult("")).toBeNull();
  expect(googleResult("#status=nonsense")).toBeNull();
});

it("explains the errors it knows, and is general about the rest", () => {
  expect(googleError("account_exists")).toBe("account.google.exists");
  expect(googleError("internal")).toBe("account.google.failed");
});

it("starts on the address Google comes back to", () => {
  const path = "/api/auth/providers/google/login";
  expect(googleLoginAddress(path, "www.playtopo.cl")).toBe(`https://playtopo.cl${path}`);
  expect(googleLoginAddress(path, "playtopo.cl")).toBe(path);
  expect(googleLoginAddress(path, "localhost")).toBe(path);
});
