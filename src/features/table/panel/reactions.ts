import type { Reaction } from "../../../net";

/** How each of the server's reactions is drawn, in the order offered. */
export const reactionEmoji: Record<Reaction, string> = {
  hello: "👋",
  well_played: "👏",
  good_game: "🤝",
  thanks: "🙏",
  wow: "😮",
  laugh: "😂",
  thinking: "🤔",
  oops: "😅",
};

export const reactions = Object.keys(reactionEmoji) as Reaction[];
