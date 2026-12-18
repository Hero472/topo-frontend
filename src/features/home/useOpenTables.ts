import { useCallback, useEffect, useState } from "react";
import { api } from "../../app/api";
import type { PublicRoom } from "../../net";

const REFRESH_MS = 10_000;

export type OpenTables =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; rooms: PublicRoom[] };

/** Public tables waiting for a player, refreshed every 10 s while the page is visible. */
export function useOpenTables(): { tables: OpenTables; refresh: () => void } {
  const [tables, setTables] = useState<OpenTables>({ state: "loading" });

  const refresh = useCallback(() => {
    api.listRooms().then(
      (rooms) => setTables({ state: "ready", rooms }),
      // Keep showing the last list if we had one; a blip shouldn't empty it.
      () => setTables((previous) => (previous.state === "ready" ? previous : { state: "error" })),
    );
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  return { tables, refresh };
}
