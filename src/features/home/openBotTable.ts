import { api } from "../../app/api";
import { withSession, type BotChoice } from "../../net";
import { botRoomSettings } from "./botTable";

/** Opens a private table with a bot waiting at it. Returns its code. */
export async function openBotTable(bot: BotChoice, turnSeconds: number): Promise<string> {
  const settings = botRoomSettings(bot, turnSeconds);
  const { invite_code } = await withSession(api, (token) => api.createRoom(token, settings));
  return invite_code;
}
