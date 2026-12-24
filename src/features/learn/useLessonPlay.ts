import { useMemo } from "react";
import type { GameView } from "../../net";
import { feedback } from "../game/feedback/feedback";
import type { Play } from "../game/play/PlayContext";
import { DRAW_PILE } from "../game/play/stackIds";
import type { Step } from "./lessons";
import { isCued, isStepCard, whyNot, type Refusal } from "./steps";

interface Lesson {
  /** What is asked for now; nothing once the lesson is done. */
  step: Step | undefined;
  game: GameView;
  /** Your turn still waits for its draw. */
  mustDraw: boolean;
  /** The pile a "tap" step asks for was tapped, or the card a "try" step asks for was tried. */
  onDone: () => void;
  onRefused: (why: Refusal) => void;
  /** The right card was picked: whatever was wrong before is over. */
  onRight: () => void;
}

/** Narrows the table's moves (`base`) to the one the step asks for, and says why another isn't it. */
export function useLessonPlay(base: Play, { step, game, mustDraw, onDone, onRefused, onRight }: Lesson): Play {
  return useMemo<Play>(() => {
    const nudge: Play["nudge"] = (stackId, index) => {
      const why = step && whyNot(step, game, stackId, index, mustDraw);
      if (!why || !base.nudge(stackId, index)) return false;
      onRefused(why);
      return true;
    };
    // No more help than the game itself gives, but Rex still explains a "no".
    if (step?.do === "win") return { ...base, nudge };

    const target = step?.do === "play" || step?.do === "try" ? step.to : null;
    /** The card to try is in your hand: picked, it could at least go to a side stack. */
    const trying = step?.do === "try" && base.hint("side-1") !== null;
    const hint: Play["hint"] = (stackId) => {
      const shown = base.hint(stackId);
      if (shown === "draw") return step?.do === "draw" ? shown : null;
      return stackId === target ? shown : null;
    };
    const holding = trying || (target !== null && base.hint(target) !== null);

    return {
      canPick: (stackId, index) => isStepCard(step, game, stackId, index) && base.canPick(stackId, index),
      isPicked: base.isPicked,
      hint,
      note: target !== null && hint(target) === "endsTurn" ? "endsTurn" : null,
      cue: (stackId, index) => (trying && index === null && stackId === target) || (!holding && isCued(step, game, stackId, index)),
      tap: (stackId, index) => {
        if (step?.do === "tap" && step.pile === stackId) {
          onDone();
          return true;
        }
        if (trying && stackId === target) {
          feedback("refused");
          base.tap("", null); // puts the card back
          onDone();
          return true;
        }
        if (!step || step.do === "look" || step.do === "tap" || step.do === "watch") return false;
        if (stackId === DRAW_PILE && step.do !== "draw") return false;
        // The rules would take the card there, but the lesson doesn't.
        const other = base.hint(stackId);
        if (step.do !== "draw" && other !== null && stackId !== target) {
          onRefused({ say: "learn.no.place" });
          return true;
        }
        if (index !== null && isStepCard(step, game, stackId, index)) onRight();
        return base.tap(stackId, index);
      },
      nudge,
      drop: (event) => {
        if (step?.do === "try" && event.targetStackId === target) {
          onDone();
          return false; // the card slides back
        }
        if (event.targetStackId === target) return base.drop(event);
        if (event.targetStackId !== event.sourceStackId) onRefused({ say: "learn.no.place" });
        return false;
      },
    };
  }, [base, step, game, mustDraw, onDone, onRefused, onRight]);
}
