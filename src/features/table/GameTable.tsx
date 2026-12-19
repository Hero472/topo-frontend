import { boardOf, type GameView, type SeatView } from "../../net";
import { t } from "../../shared/i18n";
import { Button } from "../../shared/ui";
import { BoardSide } from "../game/board/BoardSide";
import CenterBoard from "../game/board/CenterBoard";
import { PlayerBar } from "../game/board/PlayerBar";

interface Props {
  game: GameView;
  seats: (SeatView | null)[];
  /** Your seat, or null when watching. */
  you: number | null;
  /** Time left in the turn, and a turn's full length, in ms. */
  msLeft: number;
  turnMs: number;
  leaving?: boolean;
  onLeave?: () => void;
}

/**
 * The game as it lies on the table: the opponent across from you, the
 * scales and the draw pile between you, your side and your hand in front
 * of you. A spectator sees seat 0 at the bottom. Nothing moves yet.
 */
export function GameTable({ game, seats, you, msLeft, turnMs, leaving = false, onLeave }: Readonly<Props>) {
  const bottom = you ?? 0;
  const top = 1 - bottom;
  const near = boardOf(game, bottom);
  const far = boardOf(game, top);

  const bar = (seat: number) => (
    <PlayerBar
      name={seats[seat]?.name ?? "…"}
      you={seat === you}
      connected={seats[seat]?.connected ?? true}
      active={game.turn.seat === seat}
      msLeft={msLeft}
      turnMs={turnMs}
    />
  );

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-2 sm:gap-3">
      {bar(top)}
      {far && <BoardSide board={far} idPrefix="opponent-" size="xs" handSize="xs" handAbove />}
      <div className="my-1 border-y border-border-primary/50 py-2 sm:my-2 sm:py-4">
        <CenterBoard scales={game.scales} dealer={game.dealer} />
      </div>
      {near && <BoardSide board={near} idPrefix="" size="sm" handSize="md" className="mt-auto" />}
      {bar(bottom)}
      {onLeave && (
        <Button variant="ghost" size="sm" className="self-center" loading={leaving} onClick={onLeave}>
          {t("table.game.leave")}
        </Button>
      )}
    </div>
  );
}
