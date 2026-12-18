import { useState } from "react";
import { readSetting, writeSetting } from "../../shared/lib/storage";

/** The turn times a player can pick, in seconds. */
export const TURN_CHOICES = [30, 60, 180, 300] as const;
export const DEFAULT_TURN_SECONDS = 60;

const TURN_KEY = "topo.turnSeconds";

/** A saved value, if it is still one of the choices; otherwise the default. */
export function parseTurnSeconds(raw: string | null): number {
  const value = Number(raw);
  return (TURN_CHOICES as readonly number[]).includes(value) ? value : DEFAULT_TURN_SECONDS;
}

export function loadTurnSeconds(): number {
  return parseTurnSeconds(readSetting(TURN_KEY));
}

export function saveTurnSeconds(seconds: number): void {
  writeSetting(TURN_KEY, String(seconds));
}

/** "30 s", "1 min", "3 min": the same in every language we ship. */
export function formatTurnTime(seconds: number): string {
  return seconds < 60 ? `${seconds} s` : `${Math.round(seconds / 60)} min`;
}

/** The turn time this device uses for new tables, remembered between visits. */
export function useTurnSeconds(): [number, (seconds: number) => void] {
  const [seconds, setSeconds] = useState(loadTurnSeconds);
  const choose = (next: number) => {
    setSeconds(next);
    saveTurnSeconds(next);
  };
  return [seconds, choose];
}
