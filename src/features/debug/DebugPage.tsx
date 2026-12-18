import PlayingCard from "../game/board/PlayingCard";
import CardPile from "../game/board/CardPile";
import CenterBoard from "../game/board/CenterBoard";
import OpponentBoard from "../game/board/OpponentBoard";
import PlayerBoard from "../game/board/PlayerBoard";
import type { Card, GameView } from "../../net";
import { Button } from "../../shared/ui";

const initialCards: Card[] = [
  { suit: "hearts", value: 1, deck: "red" },
  { suit: "diamonds", value: 7, deck: "blue" },
  { suit: "clubs", value: 10, deck: "red" },
  { suit: "spades", value: 13, deck: "blue" },
];

// A game in progress, shaped like the server's (from the backend's "welcome, mid-game" example).
const game: GameView = {
  boards: [
    {
      seat: 0,
      hand: [
        { deck: "blue", suit: "hearts", value: 12 },
        { deck: "red", suit: "spades", value: 4 },
        { deck: "blue", suit: "clubs", value: 3 },
        { deck: "blue", suit: "diamonds", value: 8 },
      ],
      personal: { count: 13, top: { deck: "red", suit: "spades", value: 5 }, colors: ["blue", "blue", "red"] },
      side: [[{ deck: "red", suit: "hearts", value: 9 }], [], [], []],
    },
    {
      seat: 1,
      hand: [{ deck: "blue" }, { deck: "blue" }, { deck: "red" }, { deck: "blue" }, { deck: "blue" }],
      personal: { count: 12, top: { deck: "blue", suit: "diamonds", value: 9 }, colors: ["red", "red", "blue"] },
      side: [[], [{ deck: "red", suit: "clubs", value: 6 }], [], []],
    },
  ],
  scales: [
    { scale_idx: 0, cards: [{ deck: "blue", suit: "spades", value: 1 }, { deck: "red", suit: "hearts", value: 2 }] },
    null, null, null, null, null, null, null,
  ],
  dealer: { count: 68, preview: ["blue", "blue", "red"] },
  turn: { seat: 0, number: 3, ends_at: 0 },
};

const ignoreDrop = () => {};

/** Sandbox for the card and board pieces. */
export default function DebugPage() {
  return (
    <main className="flex w-full flex-col items-start gap-6 overflow-x-hidden">
      <Button variant="primary">button</Button>
      <div className="flex gap-3">
        <PlayingCard card={initialCards[0]} />
        <PlayingCard card={{ deck: "red" }} />
      </div>
      <CardPile cards={initialCards} stackId="debug" layout="stack" />
      <div className="flex w-full flex-col gap-4">
        <OpponentBoard board={game.boards[1]} name="Bob" isMyTurn={false} />
        <CenterBoard scales={game.scales} dealer={game.dealer} onDrop={ignoreDrop} />
        <PlayerBoard board={game.boards[0]} playerName="Alice" isMyTurn onDrop={ignoreDrop} />
      </div>
    </main>
  );
}
