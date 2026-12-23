import type { BotChoice, SettingsInput } from "../../net";
import { readSetting, writeSetting } from "../../shared/lib/storage";

/** The bots the server offers, a ladder from Level 1 up. */
export const BOTS: readonly BotChoice[] = ["rex", "lenora", "joule", "winston"];

/** What the first two levels were called before the ladder, as a device may still have saved them. */
const OLD_NAMES: Readonly<Record<string, BotChoice>> = { rules: "rex", search: "lenora" };

const KEY = "topo.bot";

/** The bot picked last time on this device; the easiest one at first. */
export function parseBotChoice(raw: string | null): BotChoice {
  if (raw !== null && Object.hasOwn(OLD_NAMES, raw)) return OLD_NAMES[raw];
  return BOTS.find((bot) => bot === raw) ?? BOTS[0];
}

export function loadBotChoice(): BotChoice {
  return parseBotChoice(readSetting(KEY));
}

export function saveBotChoice(bot: BotChoice): void {
  writeSetting(KEY, bot);
}

/** A table for one person and a bot. The server takes a bot only at a private table. */
export function botRoomSettings(bot: BotChoice, turnSeconds: number): Required<SettingsInput> {
  return { name: "", turn_seconds: turnSeconds, visibility: "private", allow_spectators: false, chat: true, bot };
}
