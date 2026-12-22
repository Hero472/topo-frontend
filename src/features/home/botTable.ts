import type { BotChoice, SettingsInput } from "../../net";
import { readSetting, writeSetting } from "../../shared/lib/storage";

/** The bots the server offers, easiest first. */
export const BOTS: readonly BotChoice[] = ["rules", "search"];

const KEY = "topo.bot";

/** The bot picked last time on this device; the easiest one at first. */
export function parseBotChoice(raw: string | null): BotChoice {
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
