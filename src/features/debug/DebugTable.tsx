import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { BoardView, Card, GameView } from "../../net";
import { Button } from "../../shared/ui";
import { MotionLayer } from "../game/motion/MotionLayer";
import { CARD_TRAVEL_MS } from "../game/motion/useCardMotion";
import { boxOf, cardElement, fly, pileElement } from "../game/motion/motion";
import { Celebration } from "../table/Celebration";
import { endingOf, type Ending } from "../table/ending";
import { GameTable } from "../table/GameTable";

const card = (n: number): Card => ({
  deck: n % 2 ? "red" : "blue",
  suit: (["spades", "hearts", "clubs", "diamonds"] as const)[n % 4],
  value: ((n * 5) % 13) + 1,
});
const cards = (count: number, from = 0) => Array.from({ length: count }, (_, i) => card(from + i));

/**
 * `/debug/table?stacks=8&scales=8&run=12&discard=24&turn=1`: a full-screen table with stacks of up to
 * that many cards and that many scales of `run` cards, and a discard pile, to see how it fits;
 * `turn` is the seat playing (you are 0).
 * The buttons replay how a game ends.
 */
export default function DebugTable() {
  const [params] = useSearchParams();
  const number = (name: string, fallback: number) => Number(params.get(name) ?? fallback);
  const stacks = number("stacks", 6);
  const run = number("run", 6);

  const side = (seat: number, count: number, i: number) => cards(Math.max(0, count), i * 3 + seat);
  const board = (seat: number): BoardView => ({
    seat,
    hand: seat === 0 ? cards(6, 3) : cards(5).map(({ deck }) => ({ deck })),
    personal: { count: 9, top: card(seat + 9), colors: ["blue", "red", "blue"] },
    side: [side(seat, stacks, 0), side(seat, stacks - 2, 1), side(seat, stacks >> 1, 2), []],
  });
  const game: GameView = {
    boards: [board(0), board(1)],
    scales: Array.from({ length: 8 }, (_, i) =>
      i < number("scales", 3) ? { scale_idx: i, cards: cards(run).map((c, n) => ({ ...c, value: i === 1 && n === run - 1 ? 13 : n + 1 })) } : null,
    ),
    dealer: { count: 40, preview: ["blue", "red", "blue"], discard: cards(number("discard", 24)) },
    turn: { seat: number("turn", 0), number: 9, ends_at: 0 },
  };

  const [ending, setEnding] = useState<Ending | null>(null);
  const finish = useCallback(() => setEnding(null), []);
  /** The winner's last card goes to their third stack; without one, the other player has left. */
  const replay = (winner: number, lastCard: boolean) => {
    const last = { zone: "side", seat: winner, stack: 2 } as const;
    const next = endingOf({ winner, reason: lastCard ? "cleared" : "opponent_left" }, 0, lastCard ? last : null);
    const landing = next?.wonAt ? cardElement(next.wonAt, null) : null;
    const from = boxOf(pileElement(winner === 0 ? "hand" : "opponent-hand"));
    const to = boxOf(landing);
    const played = game.boards[winner].side[2].at(-1);
    if (from && to && played) {
      const start = { ...from, left: from.left + from.width / 2 - to.width / 2, width: to.width };
      fly({ card: played, from: start, to, flip: false, delay: 0, duration: CARD_TRAVEL_MS[winner === 0 ? "yours" : "theirs"] }, landing);
    }
    setEnding(next);
  };
  const seat = { ready: true, connected: true };

  return (
    <>
      <GameTable
        fit
        over={ending !== null}
        game={game}
        seats={[{ ...seat, player_id: "a", name: "Alice" }, { ...seat, player_id: "b", name: "Bob" }]}
        you={0}
        msLeft={20_000}
        turnMs={30_000}
        onLeave={() => {}}
      />
      <div className="fixed top-2 right-2 z-30 flex gap-1">
        <Button size="sm" onClick={() => replay(0, true)}>Win</Button>
        <Button size="sm" onClick={() => replay(0, false)}>They left</Button>
        <Button size="sm" onClick={() => replay(1, true)}>Loss</Button>
      </div>
      <MotionLayer />
      {ending && <Celebration ending={ending} onDone={finish} />}
    </>
  );
}
