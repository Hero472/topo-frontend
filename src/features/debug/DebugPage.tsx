import CardView from "../game/board/CardView";
import CardPile from "../game/board/CardPile";
import type { Card } from "../../protocol/types";
import { Button } from "../../shared/ui";

const initialCards: Card[] = [
  { suit: "hearts", value: 1, deck: "red" },
  { suit: "diamonds", value: 7, deck: "blue" },
  { suit: "clubs", value: 10, deck: "red" },
  { suit: "spades", value: 13, deck: "blue" },
  { suit: "hearts", value: 1, deck: "red" },
  { suit: "diamonds", value: 7, deck: "blue" },
  { suit: "clubs", value: 10, deck: "red" },
  { suit: "spades", value: 13, deck: "blue" },
];

export default function DebugPage() {
  return (
    <main className="flex w-full flex-col items-start gap-6 overflow-x-hidden">
      <Button variant="primary">button</Button>
      <CardView card={initialCards[0]}/>
      <CardPile cards={initialCards} stackId={""} layout={"stack"}/>
    </main>
  );
}