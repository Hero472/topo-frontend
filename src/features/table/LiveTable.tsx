import { msUntil, type InRoom } from "../../net";
import { t } from "../../shared/i18n";
import { GameTable } from "./GameTable";
import { useNow } from "./useNow";

interface Props {
  state: InRoom;
  leaving: boolean;
  onLeave: () => void;
}

/** The game table fed from the room: the live game, the seats and the turn clock. */
export function LiveTable({ state, leaving, onLeave }: Readonly<Props>) {
  const now = useNow(true);
  const { room, you } = state;
  if (room.phase !== "playing") return null;

  const leave = () => {
    // Watching costs nothing; a player who leaves gives the game away.
    if (you.seat === null || globalThis.confirm(t("table.game.leaveConfirm"))) onLeave();
  };

  return (
    <GameTable
      game={room.game}
      seats={room.seats}
      you={you.seat}
      msLeft={msUntil(state, room.game.turn.ends_at, now)}
      turnMs={room.settings.turn_seconds * 1000}
      leaving={leaving}
      onLeave={leave}
    />
  );
}
