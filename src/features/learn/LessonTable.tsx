import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { turnStep, useRoom, useRoomEvent, type GameView, type InRoom, type ServerEvent, type Zone } from "../../net";
import { t } from "../../shared/i18n";
import DragOverlay from "../game/drag/DragOverlay";
import { feedback } from "../game/feedback/feedback";
import { useAudioUnlock, useGameFeedback } from "../game/feedback/useGameFeedback";
import { MotionLayer } from "../game/motion/MotionLayer";
import { useCardMotion } from "../game/motion/useCardMotion";
import { PlayContext } from "../game/play/PlayContext";
import { useTablePlay } from "../game/play/useTablePlay";
import { Celebration } from "../table/Celebration";
import { endingOf, finalState, type Ending } from "../table/ending";
import { GameTable } from "../table/GameTable";
import { CoachBar } from "./CoachBar";
import { fill } from "./fill";
import { lessonAfter, type Lesson } from "./lessons";
import { YOU } from "./practice";
import { saveFinished } from "./progress";
import { RuleCard } from "./RuleCard";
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
  /** You ended a turn without winning, in the game you play by yourself. */
  passed: boolean;
}

const START: Progress = { at: 0, refusal: null, passed: false };

type Change = { type: "event"; event: ServerEvent } | { type: "next" } | { type: "refused"; why: Refusal } | { type: "calm" };

interface Props {
  lesson: Lesson;
  /** Starts with the lesson's rule open. */
  intro: boolean;
  onRestart: () => void;
  onExit: () => void;
}

/** A lesson at the real table, once it is laid. Inside the practice room's provider. */
export function LessonTable(props: Readonly<Props>) {
  const room = useRoom();
  const lastMove = useRef<Zone | null>(null);
  /** A won game leaves the room; the table stays as it was then. */
  const [over, setOver] = useState<{ ending: Ending; table: InRoom } | null>(null);
  const [celebrated, setCelebrated] = useState(false);
  const onCelebrated = useCallback(() => setCelebrated(true), []);

  useRoomEvent((event) => {
    if (event.type === "card_moved") lastMove.current = event.to;
    // `room` is what is on screen: the table, just before it goes.
    if (event.type !== "game_over" || room.status !== "in_room") return;
    const ending = endingOf(event.result, YOU, lastMove.current);
    if (ending) setOver({ ending, table: finalState(room, event.result) });
  });

  const state = over?.table ?? room;
  if (state.status !== "in_room" || state.room.phase !== "playing") return null;
  return (
    <>
      <Playing {...props} state={state} game={state.room.game} over={over !== null} />
      {over && !celebrated && <Celebration ending={over.ending} onDone={onCelebrated} />}
    </>
  );
}

function Playing({ lesson, intro, onRestart, onExit, state, game, over }: Readonly<Props & { state: InRoom; game: GameView; over: boolean }>) {
  const [{ at, refusal, passed }, change] = useReducer((progress: Progress, action: Change): Progress => {
    switch (action.type) {
      case "event":
        if (completes(lesson.steps[progress.at], action.event)) return { ...START, at: progress.at + 1 };
        return action.event.type === "turn" ? { ...progress, refusal: null, passed: true } : progress;
      case "next":
        return { ...START, at: Math.min(progress.at + 1, lesson.steps.length) };
      case "refused":
        return { ...progress, refusal: action.why };
      case "calm":
        return { ...progress, refusal: null };
    }
  }, START);
  const [reading, setReading] = useState(intro);
  const step = lesson.steps.at(at);
  const done = at >= lesson.steps.length;

  useRoomEvent((event) => change({ type: "event", event }));
  const next = useCallback(() => change({ type: "next" }), []);
  const refuse = useCallback((why: Refusal) => change({ type: "refused", why }), []);

  const playFailed = useCallback(() => refuse({ say: "learn.playFailed" }), [refuse]);
  const calm = useCallback(() => change({ type: "calm" }), []);

  useEffect(() => {
    if (!refusal) return;
    const timer = setTimeout(calm, REFUSAL_MS);
    return () => clearTimeout(timer);
  }, [refusal, calm]);

  useEffect(() => {
    if (!done) return;
    saveFinished(lesson.id);
    if (over) return; // a won game has its own sound
    const timer = setTimeout(() => feedback("completed"), END_DELAY_MS);
    return () => clearTimeout(timer);
  }, [done, over, lesson]);

  const { play: tablePlay } = useTablePlay(state);
  const play = useLessonPlay(tablePlay, { step, game, mustDraw: turnStep(state) === "draw", onDone: next, onRefused: refuse, onRight: calm });
  useAudioUnlock();
  useCardMotion(YOU);
  useGameFeedback(false, Infinity);

  let text = t(step?.say ?? lesson.end);
  if (step?.do === "win" && passed) text = t("learn.lessons.tips.again");
  if (refusal) text = fill(t(refusal.say), { card: refusal.card, below: refusal.below });

  return (
    <PlayContext.Provider value={play}>
      <CoachBar
        lesson={lesson}
        at={at}
        text={text}
        refusing={refusal !== null}
        onNext={step?.do === "look" ? next : undefined}
        after={lessonAfter(lesson)}
        onReadRule={() => setReading(true)}
        onRestart={onRestart}
        onExit={onExit}
        onPlayFailed={playFailed}
      />
      <GameTable fit over={over} game={game} seats={state.room.seats} you={YOU} />
      <MotionLayer />
      <DragOverlay />
      <RuleCard rule={lesson.rule} open={reading} onClose={() => setReading(false)} />
    </PlayContext.Provider>
  );
}
