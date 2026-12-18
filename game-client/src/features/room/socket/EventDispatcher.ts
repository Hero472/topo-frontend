import { useGameStore } from "../../game/useGameStore";
import { useRoomStore } from "../useRoomStore";
import type { ServerEvent } from "../../../protocol/types";


export function applyServerMessage(msg: ServerEvent) {
  if (msg.type === "full_state") {
    useGameStore.getState().applyFullState(msg);
  }
  useRoomStore.getState().applyEvent(msg);
  useGameStore.getState().applyEvent(msg);
}