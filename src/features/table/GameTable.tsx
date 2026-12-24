import { useRef, useState } from "react";
import { boardOf, discardOf, type GameView, type SeatView } from "../../net";
import { t } from "../../shared/i18n";
import { Button, ClockIcon, TrophyIcon } from "../../shared/ui";
import { BoardSide } from "../game/board/BoardSide";
import CenterBoard from "../game/board/CenterBoard";
import { StackSheet } from "../game/board/StackSheet";
import { PlayerBar } from "../game/board/PlayerBar";
import { FeedbackToggles } from "../game/feedback/FeedbackToggles";
import { usePlay } from "../game/play/PlayContext";
import { useFitTable } from "./useFitTable";
import { seatName } from "./seatName";

/** The pile shown in full: a seat's side stack or a scale (both count from 0), or the discard. */
type Opened = { seat: number; stack: number } | { scale: number } | "discard";

interface Props {
  game: GameView;
  seats: (SeatView | null)[];
  /** Your seat, or null when watching. */
  you: number | null;
  /** Time left in the turn, and a turn's full length, in ms. Without them there is no clock. */
  msLeft?: number | null;
  turnMs?: number;
  /** The table is the whole screen: close it up rather than scroll. */
  fit?: boolean;
  /** The game has ended: an open pile closes, so the end is seen. */
  over?: boolean;
  leaving?: boolean;
  onLeave?: () => void;
}

/**
 * The game as it lies on the table: the opponent across from you, the
 * scales, the draw pile and the discard between you, your side and your hand in front
 * of you. A spectator sees seat 0 at the bottom. Moves come from the
 * play context around it; without one, nothing moves.
 */
export function GameTable({ game, seats, you, msLeft = null, turnMs = 0, fit = false, over = false, leaving = false, onLeave }: Readonly<Props>) {
  const bottom = you ?? 0;
  const top = 1 - bottom;
  const near = boardOf(game, bottom);
  const far = boardOf(game, top);
  const play = usePlay();
  const table = useRef<HTMLDivElement>(null);
  useFitTable(table, game, fit);
  const [opened, setOpened] = useState<Opened | null>(null);
  // Whose turn it is shows on their side for as long as it lasts.
  const glow = (seat: number) => (over || game.turn.seat !== seat ? null : seat === you ? "you" : "other");
  const yourWait = !over && you !== null && game.turn.seat !== you;

  // Read from the live game, so an open pile keeps up with it.
  const openedPile = () => {
    if (!opened) return null;
    if (opened === "discard") {
      const cards = discardOf(game.dealer);
      return { title: `${t("board.discardTitle")} (${cards.length})`, cards };
    }
    if ("scale" in opened) {
      return { title: `${t("board.scaleTitle")} ${opened.scale + 1}`, cards: game.scales[opened.scale]?.cards ?? [] };
    }
    return {
      title: `${seatName(seats[opened.seat]) ?? "…"} · ${t("board.sideTitle")} ${opened.stack + 1}`,
      cards: boardOf(game, opened.seat)?.side[opened.stack] ?? [],
    };
  };

  const bar = (seat: number) => (
    <PlayerBar
      name={seatName(seats[seat]) ?? "…"}
      you={seat === you}
      connected={seats[seat]?.connected ?? true}
      active={!over && game.turn.seat === seat}
      msLeft={msLeft}
      turnMs={turnMs}
    />
  );

  return (
    <>
      {/* A tap on the felt puts the picked card back. */}
      <div ref={table} className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-2 sm:gap-3 flat:grid flat:grid-cols-[auto_1fr] flat:grid-rows-[auto_1fr_1fr_auto] flat:gap-x-4 flat:gap-y-1" onClick={() => play.tap("", null)}>
        {bar(top)}
        {far && <BoardSide board={far} idPrefix="opponent-" size="xs" handSize="xs" handAbove glow={glow(top)} onOpenStack={(stack) => setOpened({ seat: top, stack })} />}
        {/* The middle takes the height to spare, and sits in the centre of it. */}
        <div className="my-1 flex flex-1 items-center border-y border-border-primary/50 py-2 sm:my-2 sm:py-4 beside:my-0 beside:py-3 flat:col-start-2 flat:row-span-3 flat:row-start-1 flat:border-0 flat:py-0">
          <CenterBoard scales={game.scales} dealer={game.dealer} onOpenScale={(scale) => setOpened({ scale })} onOpenDiscard={() => setOpened("discard")} />
        </div>
        {near && (
          <div className="relative">
            {/* Over your side, out of the layout, so nothing shifts under the card you hold. */}
            {play.note && (
              <p className="pointer-events-none absolute inset-x-0 -top-6 flex items-center justify-center gap-1.5 text-xs font-medium text-brand-secondary">
                {play.note === "wins" ? <TrophyIcon /> : <ClockIcon />}
                {t(play.note === "wins" ? "board.winsNote" : "board.endsTurnNote")}
              </p>
            )}
            <BoardSide board={near} idPrefix="" size="sm" handSize="md" glow={glow(bottom)} dim={yourWait} onOpenStack={(stack) => setOpened({ seat: bottom, stack })} />
          </div>
        )}
        {bar(bottom)}
        {onLeave && (
          // Phones keep the right corner free for the chat button.
          <div className="grid grid-cols-3 items-center flat:col-start-2 flat:row-start-4">
            <FeedbackToggles />
            <Button variant="ghost" size="sm" className="justify-self-center" loading={leaving} onClick={onLeave}>
              {t("table.game.leave")}
            </Button>
          </div>
        )}
      </div>
      <StackSheet pile={over ? null : openedPile()} onClose={() => setOpened(null)} />
    </>
  );
}
