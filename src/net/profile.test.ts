import { expect, it } from "vitest";
import { createProfileApi } from "./profile";
import { fakeFetch } from "./testing";

it("asks for the statistics in a time zone, and for the rivals by pages", async () => {
  const { fetch, calls } = fakeFetch({ body: {} }, { body: { rivals: [], more: false } });
  const profile = createProfileApi("", fetch);
  await profile.stats("America/Santiago");
  expect(await profile.rivals("win_rate", 2)).toEqual({ rivals: [], more: false });
  expect(calls.map((call) => call.url)).toEqual([
    "/api/profile/stats?tz=America%2FSantiago",
    "/api/profile/rivals?sort=win_rate&page=2",
  ]);
});
