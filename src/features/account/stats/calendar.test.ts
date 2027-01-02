import { expect, it } from "vitest";
import { calendarWeeks, level, startsMonth } from "./calendar";

it("has 53 weeks from Monday to today", () => {
  // A Friday.
  const weeks = calendarWeeks("2027-01-01", [{ day: "2026-12-31", games: 4 }]);
  expect(weeks).toHaveLength(53);
  expect(weeks.slice(0, -1).every((week) => week.length === 7)).toBe(true);
  expect(weeks[52].map(({ day, games }) => [day, games])).toEqual([
    ["2026-12-28", 0], ["2026-12-29", 0], ["2026-12-30", 0], ["2026-12-31", 4], ["2027-01-01", 0],
  ]);
  expect(weeks[0][0].day).toBe("2025-12-29");
});

it("starts and ends the week on the right days, leap years included", () => {
  expect(calendarWeeks("2028-03-05", [])[52].map(({ day }) => day.slice(5))).toEqual([
    "02-28", "02-29", "03-01", "03-02", "03-03", "03-04", "03-05",
  ]);
  // The oldest day is never older than the 371 the server sends.
  const all = calendarWeeks("2028-03-05", []).flat();
  expect(all).toHaveLength(371);
  expect(new Set(all.map(({ day }) => day)).size).toBe(371);
  expect(calendarWeeks("2028-03-06", [])[52]).toHaveLength(1);
});

it("names each month once", () => {
  const weeks = calendarWeeks("2027-01-01", []);
  const months = weeks.filter((_, n) => startsMonth(weeks, n)).map((week) => week[0].day.slice(0, 7));
  expect(months).toHaveLength(12);
  expect(months[0]).toBe("2026-01");
  expect(months[11]).toBe("2026-12");
});

it("colours busier days more", () => {
  expect([0, 1, 2, 3, 4, 6, 7, 100].map(level)).toEqual([0, 1, 2, 2, 3, 3, 4, 4]);
});
