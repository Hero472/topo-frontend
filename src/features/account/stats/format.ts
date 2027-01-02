import type { Results } from "../../../net";

/** Like `58%`, or a dash before the first game. */
export function winRate({ games, wins }: Results): string {
  return games === 0 ? "–" : `${Math.round((wins / games) * 100)}%`;
}

/** Like `3 h 25 min`, the same in every language. From 100 hours on, only the hours. */
export function playTime(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return ms > 0 ? "< 1 min" : "0 min";
  const hours = Math.floor(minutes / 60);
  if (hours >= 100) return `${hours} h`;
  return hours === 0 ? `${minutes} min` : `${hours} h ${minutes % 60} min`;
}

export type Lead = "ahead" | "behind" | "even";

/** Who has won more of the games between two players, for the one with these results. */
export function lead({ wins, losses }: Results): Lead {
  if (wins === losses) return "even";
  return wins > losses ? "ahead" : "behind";
}
