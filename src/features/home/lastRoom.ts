import { readSetting, writeSetting } from "../../shared/lib/storage";

const KEY = "topo.lastRoom";

/** Remembers the room this device was last seated in, for the "rejoin" banner. */
export function rememberRoom(code: string): void {
  writeSetting(KEY, code);
}

export function lastRoom(): string | null {
  return readSetting(KEY) || null;
}

export function forgetRoom(): void {
  writeSetting(KEY, "");
}
