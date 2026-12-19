import { useCallback, useRef, useState } from "react";
import { useRoomEvent, type InRoom, type RoomState, type Zone } from "../../net";
import { feedback } from "../game/feedback/feedback";
import { endingOf, finalState, type Ending } from "./ending";

/** The ending being shown, and the table as it was then. */
export interface ShownEnding {
  ending: Ending;
  table: InRoom;
}

/**
 * Holds on to the table for a moment when a game ends in front of you. Only
 * the event counts: after a reload the result shows at once.
 */
export function useEnding(state: RoomState): { shown: ShownEnding | null; finish: () => void } {
  const [shown, setShown] = useState<ShownEnding | null>(null);
  const lastMove = useRef<Zone | null>(null);

  useRoomEvent((event) => {
    switch (event.type) {
      case "card_moved":
        lastMove.current = event.to;
        break;
      case "game_over": {
        // `state` is what is on screen: the table, just before it goes.
        if (state.status !== "in_room") break;
        const ending = endingOf(event.result, state.you.seat, lastMove.current);
        if (!ending) break;
        if (!document.hidden) setShown({ ending, table: finalState(state, event.result) });
        else if (ending.sound) feedback(ending.sound);
        break;
      }
      // The room has moved on, or we have just come back to it.
      case "welcome":
      case "countdown":
      case "game_started":
        lastMove.current = null;
        setShown(null);
        break;
    }
  });

  const finish = useCallback(() => setShown(null), []);
  return { shown, finish };
}
