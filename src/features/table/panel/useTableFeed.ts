import { useRef, useState } from "react";
import { useRoomEvent, type Reaction } from "../../../net";
import { addToLog, type LogEntry } from "./log";

/** How long a reaction stays up, in ms. */
const REACTION_MS = 3500;

export interface ShownReaction {
  id: number;
  seat: number | null;
  name: string;
  reaction: Reaction;
}

/** What only passes by as events: the game's log, and the reactions up right now. */
export function useTableFeed(): { log: LogEntry[]; shown: ShownReaction[] } {
  const [log, setLog] = useState<LogEntry[]>([]);
  const [shown, setShown] = useState<ShownReaction[]>([]);
  const nextId = useRef(0);

  useRoomEvent((event) => {
    setLog((current) => addToLog(current, event));
    if (event.type !== "reaction") return;
    const { seat, name, reaction } = event;
    const id = nextId.current++;
    // A new one replaces the same person's last.
    setShown((current) => [...current.filter((r) => r.seat !== seat || r.name !== name), { id, seat, name, reaction }]);
    setTimeout(() => setShown((current) => current.filter((r) => r.id !== id)), REACTION_MS);
  });

  return { log, shown };
}
