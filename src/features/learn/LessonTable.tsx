import { useCallback, useEffect, useReducer } from "react";
import { useRoom, useRoomEvent, type InRoom, type ServerEvent } from "../../net";
import { t } from "../../shared/i18n";
import DragOverlay from "../game/drag/DragOverlay";
import { feedback } from "../game/feedback/feedback";
import { useAudioUnlock, useGameFeedback } from "../game/feedback/useGameFeedback";
import { MotionLayer } from "../game/motion/MotionLayer";
import { useCardMotion } from "../game/motion/useCardMotion";
import { PlayContext } from "../game/play/PlayContext";
import { useTablePlay } from "../game/play/useTablePlay";
import { GameTable } from "../table/GameTable";
import { CoachBar } from "./CoachBar";
import { fill } from "./fill";
import { lessonAfter, type Lesson } from "./lessons";
import { YOU } from "./practice";
import { saveFinished } from "./progress";
import { completes, type Refusal } from "./steps";
import { useLessonPlay } from "./useLessonPlay";

/** How long Rex explains a "no" before repeating what to do, in ms. */
const REFUSAL_MS = 4500;
/** The last card lands before the lesson is over, in ms. */
const END_DELAY_MS = 350;

interface Progress {
  /** Steps done. */
  at: number;
  refusal: Refusal | null;
}

type Change = { type: "event"; event: ServerEvent } | { type: "next" } | { type: "refused"; why: Refusal } | { type: "calm" };

interface Props {
  lesson: Lesson;
  onRestart: () => void;
  onExit: () => void;
}

/** A lesson at the real table, once it is laid. Inside the practice room's provider. */
export function LessonTable(props: Readonly<Props>) {
  const state = useRoom();
  return state.status === "in_room" && state.room.phase === "playing" ? <Playing {...props} state={state} game={state.room.game} /> : null;
}

function Playing({ lesson, onRestart, onExit, state, game }: Readonly<Props & { state: InRoom; game: Parameters<typeof GameTable>[0]["game"] }>) {
  const [{ at, refusal }, change] = useReducer((progress: Progress, action: Change): Progress => {
    switch (action.type) {
      case "event":
        return completes(lesson.steps[progress.at], action.event) ? { at: progress.at + 1, refusal: null } : progress;
      case "next":
        return { at: Math.min(progress.at + 1, lesson.steps.length), refusal: null };
      case "refused":
        return { ...progress, refusal: action.why };
      case "calm":
        return { ...progress, refusal: null };
    }
  }, { at: 0, refusal: null });
  const step = lesson.steps.at(at);
  const done = at >= lesson.steps.length;

  useRoomEvent((event) => change({ type: "event", event }));
  const next = useCallback(() => change({ type: "next" }), []);
  const refuse = useCallback((why: Refusal) => change({ type: "refused", why }), []);

  const calm = useCallback(() => change({ type: "calm" }), []);

  useEffect(() => {
    if (!refusal) return;
    const timer = setTimeout(calm, REFUSAL_MS);
    return () => clearTimeout(timer);
  }, [refusal, calm]);

  useEffect(() => {
    if (!done) return;
    saveFinished(lesson.id);
    const timer = setTimeout(() => feedback("completed"), END_DELAY_MS);
    return () => clearTimeout(timer);
  }, [done, lesson]);

  const { play: tablePlay } = useTablePlay(state);
  const play = useLessonPlay(tablePlay, { step, game, onTapped: next, onRefused: refuse, onRight: calm });
  useAudioUnlock();
  useCardMotion(YOU);
  useGameFeedback(false, Infinity);

  const text = refusal ? fill(t(refusal.say), { card: refusal.card, below: refusal.below }) : t(step?.say ?? lesson.end);

  return (
    <PlayContext.Provider value={play}>
      <CoachBar
        lesson={lesson}
        at={at}
        text={text}
        refusing={refusal !== null}
        onNext={step?.do === "look" ? next : undefined}
        after={lessonAfter(lesson)}
        onRestart={onRestart}
        onExit={onExit}
      />
      <GameTable fit game={game} seats={state.room.seats} you={YOU} />
      <MotionLayer />
      <DragOverlay />
    </PlayContext.Provider>
  );
}
