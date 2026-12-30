import { useEffect, useState } from "react";
import { api } from "../../app/api";
import { ApiError, loadSession } from "../../net";
import { forgetRoom, lastRoom } from "./lastRoom";

/** The code of the last room, if it still holds our seat. */
export function useHeldSeat(): string | null {
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    const room = lastRoom();
    const session = loadSession();
    if (!room || !session) return;
    let live = true;
    api.previewInvite(room, undefined, session.token).then(
      (preview) => {
        if (preview.join === "returning") {
          if (live) setCode(room);
        } else {
          forgetRoom();
        }
      },
      (error: unknown) => {
        // Gone (404) or not ours any more: stop asking. Offline: try next visit.
        if (error instanceof ApiError && error.status > 0) forgetRoom();
      },
    );
    return () => {
      live = false;
    };
  }, []);

  return code;
}
