import type { CloseReason } from "../../net";
import type { TranslationKeys } from "../../shared/i18n";

/** What to tell the player when the room shut its door for good. */
export function closeMessage(reason: CloseReason): TranslationKeys {
  switch (reason) {
    case "room_closed":
      return "table.closed.roomClosed";
    case "room_full":
      return "table.closed.roomFull";
    case "removed":
      return "table.closed.removed";
    case "needs_invite":
      return "table.closed.needsInvite";
    case "other_tab":
      return "table.closed.otherTab";
    case "wrong_version":
      return "table.closed.wrongVersion";
    default:
      return "table.closed.dropped";
  }
}
