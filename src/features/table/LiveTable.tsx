import { msUntil, type InRoom } from "../../net";
import { t } from "../../shared/i18n";
import { Alert } from "../../shared/ui";
import DragOverlay from "../game/drag/DragOverlay";
import { useGameFeedback } from "../game/feedback/useGameFeedback";
import { MotionLayer } from "../game/motion/MotionLayer";
import { useCardMotion } from "../game/motion/useCardMotion";
import { PlayContext } from "../game/play/PlayContext";
import { useTablePlay } from "../game/play/useTablePlay";
import { Celebration } from "./Celebration";
import type { Ending } from "./ending";
import { GameTable } from "./GameTable";
import { useNow } from "./useNow";
import { useTurnTab } from "./useTurnTab";

interface Props {
  state: InRoom;
  /** The game is over, and `state` is how it ended. */
  ending?: Ending;
  onEnded: () => void;
  leaving: boolean;
  onLeave: () => void;
}

/** The game table fed from the room: the live game, the seats, the turn clock and your moves. */
export function LiveTable({ state, ending, onEnded, leaving, onLeave }: Readonly<Props>) {
  const now = useNow(true);
  const { play, error } = useTablePlay(state);
  const { room, you } = state;
  useCardMotion(you.seat);
  const turn = room.phase === "playing" ? room.game.turn : null;
  const msLeft = turn ? msUntil(state, turn.ends_at, now) : 0;
  const yourTurn = ending === undefined && turn !== null && turn.seat === you.seat;
  useGameFeedback(turn !== null && turn.seat === you.seat, msLeft);
  useTurnTab(yourTurn);
  if (room.phase !== "playing") return null;

  const leave = () => {
    // Watching costs nothing; a player who leaves gives the game away.
    if (you.seat === null || globalThis.confirm(t("table.game.leaveConfirm"))) onLeave();
  };

  return (
    <PlayContext.Provider value={play}>
      <GameTable
        fit
        over={ending !== undefined}
        game={room.game}
        seats={room.seats}
        you={you.seat}
        msLeft={msLeft}
        turnMs={room.settings.turn_seconds * 1000}
        leaving={leaving}
        onLeave={leave}
      />
      <MotionLayer />
      <DragOverlay />
      {ending && <Celebration ending={ending} onDone={onEnded} />}
      {error && (
        <div className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-4">
          <Alert tone="error" className="bg-background-secondary shadow-lg">
            {error}
          </Alert>
        </div>
      )}
    </PlayContext.Provider>
  );
}
