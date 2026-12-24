import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { stubLocalStorage } from "../../net/testing";
import { loadFinished, saveFinished } from "./progress";

beforeEach(() => void stubLocalStorage());
afterEach(() => void vi.unstubAllGlobals());

it("remembers the finished lessons, each once", () => {
  expect(loadFinished()).toEqual(new Set());
  saveFinished("goal");
  saveFinished("scales");
  saveFinished("goal");
  expect(loadFinished()).toEqual(new Set(["goal", "scales"]));
});
