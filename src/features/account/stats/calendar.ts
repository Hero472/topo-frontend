import type { DayPlayed } from "../../../net";

export interface CalendarDay {
  /** Like `2027-01-31`. */
  day: string;
  games: number;
}

/** Weeks the calendar shows, this one included. */
const WEEKS = 53;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The last year in weeks that start on Monday, oldest first. The last one ends today.
 * Days are only dates here, so they are counted in UTC, where each has 24 hours.
 */
export function calendarWeeks(today: string, played: readonly DayPlayed[]): CalendarDay[][] {
  const games = new Map(played.map(({ day, games }) => [day, games]));
  const end = Date.parse(today);
  const weekday = (new Date(end).getUTCDay() + 6) % 7; // 0 is Monday
  const start = end - ((WEEKS - 1) * 7 + weekday) * DAY_MS;

  const weeks: CalendarDay[][] = [];
  for (let time = start; time <= end; time += DAY_MS) {
    if ((time - start) % (7 * DAY_MS) === 0) weeks.push([]);
    const day = new Date(time).toISOString().slice(0, 10);
    weeks[weeks.length - 1].push({ day, games: games.get(day) ?? 0 });
  }
  return weeks;
}

/** How strong a day's colour is, from 0 (no games) to 4. */
export function level(games: number): 0 | 1 | 2 | 3 | 4 {
  if (games === 0) return 0;
  if (games === 1) return 1;
  if (games <= 3) return 2;
  return games <= 6 ? 3 : 4;
}

/** Whether a new month starts in this week, to write its name above. The first week has none: its month is cut. */
export function startsMonth(weeks: readonly CalendarDay[][], week: number): boolean {
  return week > 0 && weeks[week][0].day.slice(0, 7) !== weeks[week - 1][0].day.slice(0, 7);
}
