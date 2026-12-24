import { useEffect, type MouseEvent } from "react";
import { cn } from "../../../shared/lib/cn";
import { feedback } from "../feedback/feedback";
import { useDropTarget } from "../drag/useDropTarget";
import { usePlay, type Hint } from "../play/PlayContext";

const brass = "ring-2 ring-brand-primary/70 shadow-[0_0_14px_rgb(217_180_95/0.45)]";
const glow: Record<Hint, string> = {
  move: brass,
  draw: brass,
  endsTurn: brass,
  wins: "ring-2 ring-state-success shadow-[0_0_16px_rgb(127_209_166/0.6)]",
};

/**
 * A pile as a place to put cards: it takes drops, glows when the picked
 * card may go there (brighter under the dragged card), and a tap on it
 * plays the picked card there. A tap the game has no use for calls `onOpen`.
 */
export function usePileTarget(stackId: string, onOpen?: () => void) {
  const play = usePlay();
  const { ref, dragOver } = useDropTarget(stackId);
  const hint = play.hint(stackId);

  const over = dragOver && hint !== null;
  useEffect(() => {
    if (over) feedback("hover");
  }, [over]);

  return {
    ref,
    hint,
    className: cn(
      "rounded-[7%/5%] ring-offset-2 ring-offset-background-primary transition-shadow",
      onOpen && "cursor-zoom-in",
      hint && cn("cursor-pointer", glow[hint]),
      play.cue?.(stackId, null) && cn(brass, "animate-cue motion-reduce:animate-none"),
      over && "ring-4 ring-brand-primary",
    ),
    onClick: (e: MouseEvent) => {
      // The table behind clears the picked card; a pile decides for itself.
      e.stopPropagation();
      if (!play.tap(stackId, null)) onOpen?.();
    },
  };
}
