import { use, useEffect, useRef, useSyncExternalStore } from "react";
import type { ServerEvent } from "../bindings";
import type { RoomClient } from "../RoomClient";
import type { ConnectionStatus } from "../RoomConnection";
import type { RoomState } from "../roomReducer";
import { RoomContext } from "./context";

/** The room's client: actions and all. Only inside a `<RoomProvider>`. */
export function useRoomClient(): RoomClient {
  const client = use(RoomContext);
  if (!client) throw new Error("Room hooks need a <RoomProvider> above them");
  return client;
}

/**
 * The room state, or a piece of it. The component re-renders only when the
 * selected value changes, so select primitives or parts of the state as they
 * are (`s => s.room.seats`), not new objects or arrays made in the selector.
 *
 *   const state = useRoom();
 *   const myTurn = useRoom(isMyTurn);
 */
export function useRoom(): RoomState;
export function useRoom<T>(selector: (state: RoomState) => T): T;
export function useRoom<T>(selector?: (state: RoomState) => T): T | RoomState {
  const client = useRoomClient();
  return useSyncExternalStore(client.subscribe, () => (selector ? selector(client.getState()) : client.getState()));
}

/** Connecting, open, reconnecting (with why), or closed (with why). */
export function useConnectionStatus(): ConnectionStatus {
  const client = useRoomClient();
  return useSyncExternalStore(client.subscribe, client.getStatus);
}

/**
 * Every action, e.g. `const { draw, playHand, chat } = useRoomActions()`.
 * Each returns a promise: resolved when the server accepts, rejected with a
 * `RequestError` (see its `code`) when it doesn't.
 */
export function useRoomActions(): RoomClient {
  return useRoomClient();
}

/** Runs `handler` for every server event, e.g. to show a reaction or play a sound. */
export function useRoomEvent(handler: (event: ServerEvent) => void): void {
  const client = useRoomClient();
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });
  useEffect(() => client.onEvent((event) => latest.current(event)), [client]);
}
