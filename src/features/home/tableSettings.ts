import type { SettingsInput, Visibility } from "../../net";
import { readSetting, writeSetting } from "../../shared/lib/storage";

/** The longest table name the backend takes. */
export const TABLE_NAME_MAX = 40;

const KEY = "topo.newTable";

/** The choices this device keeps between tables. The turn time has its own setting; the name is not kept. */
export interface TableChoices {
  visibility: Visibility;
  spectators: boolean;
  chat: boolean;
}

/** The backend's own defaults. */
export const DEFAULT_CHOICES: TableChoices = { visibility: "private", spectators: false, chat: true };

/** The saved choices; anything missing or damaged goes back to its default. */
export function parseTableChoices(raw: string | null): TableChoices {
  let saved: Partial<Record<keyof TableChoices, unknown>> | null = null;
  try {
    saved = JSON.parse(raw ?? "null");
  } catch {
    // Not JSON: use the defaults.
  }
  return {
    visibility: saved?.visibility === "public" ? "public" : DEFAULT_CHOICES.visibility,
    spectators: typeof saved?.spectators === "boolean" ? saved.spectators : DEFAULT_CHOICES.spectators,
    chat: typeof saved?.chat === "boolean" ? saved.chat : DEFAULT_CHOICES.chat,
  };
}

export function loadTableChoices(): TableChoices {
  return parseTableChoices(readSetting(KEY));
}

export function saveTableChoices(choices: TableChoices): void {
  writeSetting(KEY, JSON.stringify(choices));
}

/** What to send to the backend. Every field is spelled out, so nothing depends on its defaults. */
export function toRoomSettings(choices: TableChoices, turnSeconds: number, name: string): Required<SettingsInput> {
  return {
    name: name.trim(),
    turn_seconds: turnSeconds,
    visibility: choices.visibility,
    allow_spectators: choices.spectators,
    chat: choices.chat,
    bot: null,
  };
}
