import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../../app/api";
import type { PublicRoom, ServerHealth } from "../../net";

const REFRESH_MS = 5_000;

export type OpenTables =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; rooms: PublicRoom[] };

export interface Lobby {
  tables: OpenTables;
  /** How busy the server is, or null when it doesn't say. */
  health: ServerHealth | null;
  /** A refresh the player asked for is under way; the automatic ones are silent. */
  refreshing: boolean;
  refresh: () => void;
}

/** Public tables waiting for a player and how busy the server is, refreshed every 5 s while the page is visible. */
export function useLobby(): Lobby {
  const [tables, setTables] = useState<OpenTables>({ state: "loading" });
  const [health, setHealth] = useState<ServerHealth | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const asked = useRef(0);
  const shown = useRef({ tables: 0, health: 0 });

  const load = useCallback(() => {
    const request = ++asked.current;
    /** False for an answer that arrives after a newer one. */
    const isNewest = (what: "tables" | "health") => {
      if (request < shown.current[what]) return false;
      shown.current[what] = request;
      return true;
    };
    return Promise.all([
      api.listRooms().then(
        (rooms) => {
          if (isNewest("tables")) setTables({ state: "ready", rooms });
        },
        // Keep showing the last list if we had one; a blip shouldn't empty it.
        () => setTables((previous) => (previous.state === "ready" ? previous : { state: "error" })),
      ),
      api.health().then(
        (busy) => {
          if (isNewest("health")) setHealth(busy);
        },
        () => {
          if (isNewest("health")) setHealth(null);
        },
      ),
    ]);
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    void load().finally(() => setRefreshing(false));
  }, [load]);

  useEffect(() => {
    const loadIfVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    void load();
    const timer = setInterval(loadIfVisible, REFRESH_MS);
    document.addEventListener("visibilitychange", loadIfVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", loadIfVisible);
    };
  }, [load]);

  return { tables, health, refreshing, refresh };
}
