import CardView from "../game/board/CardView";
import CardPile from "../game/board/CardPile";
import type { Card } from "../../protocol/types";
import "./DebugPage.css";
import { Button } from "../../shared/ui/Button";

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
    <main className="debug-page">
      <Button variant="primary">button</Button>
      <CardView card={initialCards[0]}/>
      <CardPile cards={initialCards} stackId={""} layout={"stack"}/>
    </main>
  );
}