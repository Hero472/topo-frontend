import PlayingCard from "../game/board/PlayingCard";
import type { Card, DeckColor, GameView, SeatView, Suit } from "../../net";
import { feedback, unlockAudio } from "../game/feedback/feedback";
import { moments } from "../game/feedback/sounds";
import { GameTable } from "../table/GameTable";
import { ResultScreen } from "../table/ResultScreen";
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
      side: [[
        { deck: "red", suit: "hearts", value: 9 },
        { deck: "blue", suit: "clubs", value: 12 },
        { deck: "red", suit: "diamonds", value: 4 },
        { deck: "blue", suit: "spades", value: 7 },
        { deck: "red", suit: "hearts", value: 13 },
        { deck: "blue", suit: "clubs", value: 2 },
        { deck: "red", suit: "diamonds", value: 8 },
        { deck: "blue", suit: "spades", value: 11 },
      ], [{ deck: "blue", suit: "clubs", value: 6 }], [], []],
    },
    {
      seat: 1,
      hand: [{ deck: "blue" }, { deck: "blue" }, { deck: "red" }, { deck: "blue" }, { deck: "blue" }],
      personal: { count: 12, top: { deck: "blue", suit: "diamonds", value: 9 }, colors: ["red", "red", "blue"] },
      side: [[], [
        { deck: "blue", suit: "clubs", value: 6 },
        { deck: "red", suit: "diamonds", value: 10 },
        { deck: "blue", suit: "spades", value: 3 },
        { deck: "red", suit: "hearts", value: 12 },
        { deck: "blue", suit: "clubs", value: 5 },
      ], [], []],
    },
  ],
  scales: [
    { scale_idx: 0, cards: [{ deck: "blue", suit: "spades", value: 1 }, { deck: "red", suit: "hearts", value: 2 }] },
    null, null, null, null, null, null, null,
  ],
  dealer: { count: 68, preview: ["blue", "blue", "red"], discard: [] },
  turn: { seat: 0, number: 3, ends_at: 0 },
};

const seats: SeatView[] = [
  { player_id: "a", name: "Alice", ready: true, connected: true },
  { player_id: "b", name: "Bob", ready: true, connected: false },
];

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
      {/* What each moment of the game sounds and feels like. */}
      <section className="flex flex-wrap gap-2">
        {moments.map((moment) => (
          <Button key={moment} size="sm" onPointerUp={unlockAudio} onClick={() => feedback(moment)}>
            {moment}
          </Button>
        ))}
      </section>
      <div className="flex gap-3">
        <PlayingCard card={initialCards[0]} />
        <PlayingCard card={{ deck: "red" }} />
      </div>
      <section className="flex w-full flex-col gap-2">
        {suits.map((suit) => (
          <div key={suit} className="flex flex-wrap gap-1">
            {values.map((value) => (
              <PlayingCard key={value} card={{ suit, value, deck: "red" }} size="sm" />
            ))}
          </div>
        ))}
        <div className="flex flex-wrap gap-1">
          {decks.map((deck) => (
            <PlayingCard key={deck} card={{ deck }} size="sm" />
          ))}
        </div>
      </section>
      <section className="flex flex-wrap items-start gap-3">
        <StackFan cards={[]} stackId="d-empty" emptyLabel="Side" size="sm" />
        <StackFan cards={run("hearts", "red", 2)} stackId="d-2" emptyLabel="" size="sm" />
        <StackFan cards={run("spades", "blue", 5)} stackId="d-5" emptyLabel="" size="sm" />
        <StackFan cards={run("diamonds", "red", 8)} stackId="d-8" emptyLabel="" size="sm" />
        <StackFan cards={run("clubs", "black", 12)} stackId="d-12" emptyLabel="" size="sm" />
      </section>
      <section className="flex flex-wrap items-start gap-4">
        <SquarePile top={{ suit: "spades", value: 13, deck: "red" }} under={["blue", "red", "white"]} count={13} stackId="d-p" emptyLabel="" size="sm" />
        <SquarePile top={{ deck: "blue" }} under={["red", "blue"]} count={68} stackId="d-draw" emptyLabel="" size="sm" />
        <SquarePile top={null} under={[]} count={0} stackId="d-none" emptyLabel="Draw" size="sm" />
      </section>
      <HandFan cards={run("hearts", "red", 6).reverse()} stackId="d-hand" emptyLabel="" size="sm" />
      <HandFan cards={[{ deck: "blue" }, { deck: "red" }, { deck: "blue" }, { deck: "black" }, { deck: "white" }]} stackId="d-opp" emptyLabel="" size="sm" />
      <GameTable game={game} seats={seats} you={0} msLeft={23_400} turnMs={30_000} />
      <ResultScreen
        result={{ winner: 0, reason: "cleared", turns: 41, duration_ms: 754_000, players: [{ cards_played: 27, cards_left: 0 }, { cards_played: 19, cards_left: 9 }], board: game }}
        score={{ wins: [2, 1], draws: 1 }}
        seats={seats}
        you={0}
      >
        <Button variant="primary" size="lg" fullWidth>Play again</Button>
      </ResultScreen>
    </main>
  );
}
