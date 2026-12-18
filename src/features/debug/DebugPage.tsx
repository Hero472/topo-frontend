import PlayingCard from "../game/board/PlayingCard";
import CenterBoard from "../game/board/CenterBoard";
import OpponentBoard from "../game/board/OpponentBoard";
import PlayerBoard from "../game/board/PlayerBoard";
import type { Card, DeckColor, GameView, Suit } from "../../net";
import { Button } from "../../shared/ui";
import { HandFan, SquarePile, StackFan } from "../game/piles";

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

const suits: Suit[] = ["spades", "hearts", "clubs", "diamonds"];
const decks: DeckColor[] = ["red", "blue", "black", "white"];
const values = Array.from({ length: 13 }, (_, i) => i + 1);

/** Ace up to `length`, as a scale builds. */
const run = (suit: Suit, deck: DeckColor, length: number): Card[] =>
  values.slice(0, length).map((value) => ({ suit, value, deck }));


/** Sandbox for the card and board pieces. */
export default function DebugPage() {
  return (
    <main className="flex w-full flex-col items-start gap-6 overflow-x-hidden">
      <Button variant="primary">button</Button>
      <div className="flex gap-3">
        <PlayingCard card={initialCards[0]} />
        <PlayingCard card={{ deck: "red" }} />
      </div>
      <section className="flex w-full flex-col gap-2">
        {suits.map((suit) => (
          <div key={suit} className="flex flex-wrap gap-1">
            {values.map((value) => (
              <PlayingCard key={value} card={{ suit, value, deck: "red" }} small />
            ))}
          </div>
        ))}
        <div className="flex flex-wrap gap-1">
          {decks.map((deck) => (
            <PlayingCard key={deck} card={{ deck }} small />
          ))}
        </div>
      </section>
      <section className="flex flex-wrap items-start gap-3">
        <StackFan cards={[]} stackId="d-empty" emptyLabel="Side" small />
        <StackFan cards={run("hearts", "red", 2)} stackId="d-2" emptyLabel="" small />
        <StackFan cards={run("spades", "blue", 5)} stackId="d-5" emptyLabel="" small />
        <StackFan cards={run("diamonds", "red", 8)} stackId="d-8" emptyLabel="" small />
        <StackFan cards={run("clubs", "black", 12)} stackId="d-12" emptyLabel="" small />
      </section>
      <section className="flex flex-wrap items-start gap-4">
        <SquarePile top={{ suit: "spades", value: 13, deck: "red" }} under={["blue", "red", "white"]} count={13} stackId="d-p" emptyLabel="" small />
        <SquarePile top={{ deck: "blue" }} under={["red", "blue"]} count={68} stackId="d-draw" emptyLabel="" small />
        <SquarePile top={null} under={[]} count={0} stackId="d-none" emptyLabel="Draw" small />
      </section>
      <HandFan cards={run("hearts", "red", 6).reverse()} stackId="d-hand" emptyLabel="" small draggable />
      <HandFan cards={[{ deck: "blue" }, { deck: "red" }, { deck: "blue" }, { deck: "black" }, { deck: "white" }]} stackId="d-opp" emptyLabel="" small />
      <div className="flex w-full flex-col gap-4">
        <OpponentBoard board={game.boards[1]} name="Bob" isMyTurn={false} />
        <CenterBoard scales={game.scales} dealer={game.dealer} onDrop={ignoreDrop} />
        <PlayerBoard board={game.boards[0]} playerName="Alice" isMyTurn onDrop={ignoreDrop} />
      </div>
    </main>
  );
}
