import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { boardOf, RequestError, turnStep, useRoomActions, type Action, type InRoom } from "../../../net";
import { t, type TranslationKeys } from "../../../shared/i18n";
import { useDragStore } from "../drag/useDragStore";
import type { CardDropEvent } from "../drag/useDropTarget";
import { feedback } from "../feedback/feedback";
import { boxOf, flash, pileElement, returnDragged } from "../motion/motion";
import { findMove, legalMoves, type Move } from "../rules/moves";
import { DRAW_PILE, sourceOf, targetId, targetOf } from "./stackIds";
import type { Hint, Play } from "./PlayContext";

/** How long a rejected move's message stays up, in ms. */
const ERROR_MS = 3000;

interface Picked {
  stackId: string;
  index: number;
}

const errorKeys: Partial<Record<RequestError["code"], TranslationKeys>> = {
  not_your_turn: "table.play.notYourTurn",
  too_fast: "table.play.tooFast",
  disconnected: "table.play.offline",
  timeout: "table.play.offline",
};

/**
 * Your moves at the table: picking a card up by tap or drag, the legal
 * targets it lights up, and sending the move. Nothing changes on screen
 * until the server says so, so a rejected card simply stays where it was.
 */
export function useTablePlay(state: InRoom): { play: Play; error: string | null } {
  const client = useRoomActions();
  const [selected, setSelected] = useState<Picked | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  // The card being dragged counts as picked, so its targets light up too.
  const dragged = useDragStore((s) => (s.dragging && s.sourceStackId ? `${s.sourceStackId}#${s.sourceIndex}` : null));

  const room = state.room;
  const game = room.phase === "playing" ? room.game : null;
  const board = game && state.you.seat !== null ? boardOf(game, state.you.seat) : null;
  const step = turnStep(state);
  const canMove = step === "play" || step === "unknown";

  const movesFrom = useCallback(
    (stackId: string, index: number): Move[] => {
      const source = sourceOf(stackId, index);
      return canMove && game && board && source ? legalMoves(game, board, source) : [];
    },
    [canMove, game, board],
  );

  const picked = useMemo<Picked | null>(() => {
    if (dragged) {
      const at = dragged.lastIndexOf("#");
      return { stackId: dragged.slice(0, at), index: Number(dragged.slice(at + 1)) };
    }
    return selected;
  }, [dragged, selected]);

  /** The picked card's moves, by the id of the pile each one lands on. */
  const targets = useMemo(() => {
    const byPile = new Map<string, Move>();
    if (picked) for (const move of movesFrom(picked.stackId, picked.index)) byPile.set(targetId(move.target), move);
    return byPile;
  }, [picked, movesFrom]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), ERROR_MS);
    return () => clearTimeout(timer);
  }, [error]);

  const send = useCallback(
    (action: Action): boolean => {
      setSelected(null);
      if (busy.current) return false;
      busy.current = true;
      client
        .play(action)
        .catch((err: unknown) => {
          const key = err instanceof RequestError ? errorKeys[err.code] : undefined;
          feedback("refused");
          setError(t(key ?? "table.play.rejected"));
        })
        .finally(() => {
          busy.current = false;
          // Accepted, the card has already moved on from where it was dropped.
          if (useDragStore.getState().held) returnDragged();
        });
      return true;
    },
    [client],
  );

  const play = useMemo<Play>(
    () => ({
      canPick: (stackId, index) => movesFrom(stackId, index).length > 0,
      isPicked: (stackId, index) => picked?.stackId === stackId && picked.index === index && targets.size > 0,
      hint: (stackId): Hint | null => {
        if (stackId === DRAW_PILE) return step === "draw" ? "draw" : null;
        const move = targets.get(stackId);
        if (!move) return null;
        if (move.wins) return "wins";
        return move.endsTurn ? "endsTurn" : "move";
      },
      note: [...targets.values()].some((m) => m.wins)
        ? "wins"
        : [...targets.values()].some((m) => m.endsTurn)
          ? "endsTurn"
          : null,
      tap: (stackId, index) => {
        const move = targets.get(stackId);
        if (move) {
          send(move.action);
          return true;
        }
        if (stackId === DRAW_PILE && (step === "draw" || step === "unknown")) {
          send({ type: "draw" });
          return true;
        }
        if (index !== null && movesFrom(stackId, index).length > 0) {
          const same = selected?.stackId === stackId && selected.index === index;
          feedback("pick");
          setSelected(same ? null : { stackId, index });
          return true;
        }
        setSelected(null);
        return targets.size > 0; // it put the picked card back
      },
      nudge: (stackId) => {
        // With a card picked, a tap elsewhere only puts it back.
        if (!board || targets.size > 0 || (stackId !== "hand" && stackId !== "personal")) return false;
        feedback("refused");
        if (step === "draw") flash(boxOf(pileElement(DRAW_PILE)), true);
        return true;
      },
      drop: (event: CardDropEvent) => {
        const source = sourceOf(event.sourceStackId, event.sourceIndex);
        const target = targetOf(event.targetStackId);
        const move = game && board && source && target ? findMove(game, board, source, target) : null;
        return move ? send(move.action) : false;
      },
    }),
    [movesFrom, picked, targets, step, selected, send, game, board],
  );

  return { play, error };
}
