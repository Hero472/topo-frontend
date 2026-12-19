import { useSearchParams } from "react-router-dom";
import type { BoardView, Card, GameView } from "../../net";
import { GameTable } from "../table/GameTable";

const card = (n: number): Card => ({
  deck: n % 2 ? "red" : "blue",
  suit: (["spades", "hearts", "clubs", "diamonds"] as const)[n % 4],
  value: ((n * 5) % 13) + 1,
});
const cards = (count: number, from = 0) => Array.from({ length: count }, (_, i) => card(from + i));

/**
 * `/debug/table?stacks=8&scales=8&run=12&discard=24`: a full-screen table with stacks of up to
 * that many cards and that many scales of `run` cards, and a discard pile, to see how it fits.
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
    turn: { seat: 0, number: 9, ends_at: 0 },
  };
  const seat = { ready: true, connected: true };

  return (
    <GameTable
      fit
      game={game}
      seats={[{ ...seat, player_id: "a", name: "Alice" }, { ...seat, player_id: "b", name: "Bob" }]}
      you={0}
      msLeft={20_000}
      turnMs={30_000}
      onLeave={() => {}}
    />
  );
}
