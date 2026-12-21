import { useEffect, useMemo, type ReactNode } from "react";
import { RoomClient, type RoomClientOptions } from "../RoomClient";
import { RoomContext } from "./context";

interface RoomProviderProps extends RoomClientOptions {
  children: ReactNode;
  /** Use an existing client instead of making one (tests, storybook). */
  client?: RoomClient;
}

/**
 * Connects to a room while mounted and gives everything inside it the room
 * hooks. Unmounting disconnects but keeps the seat; call `leave()` to give it up.
 */
export function RoomProvider({ children, client: given, inviteCode, inviteKey, api, wsBase, createSocket }: RoomProviderProps) {
  const client = useMemo(
    () => given ?? new RoomClient({ inviteCode, inviteKey, api, wsBase, createSocket }),
    [given, inviteCode, inviteKey, api, wsBase, createSocket],
  );

  useEffect(() => {
    client.connect();
    // Back online: reconnect now instead of waiting out the backoff.
    const online = () => client.retryNow();
    window.addEventListener("online", online);
    return () => {
      window.removeEventListener("online", online);
      client.disconnect();
    };
  }, [client]);

  return <RoomContext value={client}>{children}</RoomContext>;
}
