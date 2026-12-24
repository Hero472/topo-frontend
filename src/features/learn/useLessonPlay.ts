import { useMemo } from "react";
import type { GameView } from "../../net";
import type { Play } from "../game/play/PlayContext";
import type { Step } from "./lessons";
import { isCued, isStepCard, whyNot, type Refusal } from "./steps";

interface Lesson {
  /** What is asked for now; nothing once the lesson is done. */
  step: Step | undefined;
  game: GameView;
  /** The pile a "tap" step asks for was tapped. */
  onTapped: () => void;
  onRefused: (why: Refusal) => void;
  /** The right card was picked: whatever was wrong before is over. */
  onRight: () => void;
}

/** Narrows the table's moves (`base`) to the one the step asks for, and says why another isn't it. */
export function useLessonPlay(base: Play, { step, game, onTapped, onRefused, onRight }: Lesson): Play {
  return useMemo<Play>(() => {
    const target = step?.do === "play" ? step.to : null;
    const hint: Play["hint"] = (stackId) => {
      const shown = base.hint(stackId);
      if (shown === "draw") return step?.do === "draw" ? shown : null;
      return stackId === target ? shown : null;
    };
    const holding = target !== null && base.hint(target) !== null;

    return {
      canPick: (stackId, index) => isStepCard(step, game, stackId, index) && base.canPick(stackId, index),
      isPicked: base.isPicked,
      hint,
      note: target !== null && hint(target) === "endsTurn" ? "endsTurn" : null,
      cue: (stackId, index) => !holding && isCued(step, game, stackId, index),
      tap: (stackId, index) => {
        if (step?.do === "tap" && step.pile === stackId) {
          onTapped();
          return true;
        }
        if (!step || step.do === "look" || step.do === "tap") return false;
        // The rules would take the card there, but the lesson doesn't.
        const other = base.hint(stackId);
        if (step.do === "play" && other !== null && stackId !== target) {
          onRefused({ say: "learn.no.place" });
          return true;
        }
        if (index !== null && isStepCard(step, game, stackId, index)) onRight();
        return base.tap(stackId, index);
      },
      nudge: (stackId, index) => {
        const why = step && whyNot(step, game, stackId, index);
        if (!why || !base.nudge(stackId, index)) return false;
        onRefused(why);
        return true;
      },
      drop: (event) => {
        if (event.targetStackId === target) return base.drop(event);
        if (event.targetStackId !== event.sourceStackId) onRefused({ say: "learn.no.place" });
        return false;
      },
    };
  }, [base, step, game, onTapped, onRefused, onRight]);
}
