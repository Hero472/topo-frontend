import { useEffect, useRef, useState } from "react";
import { feedback } from "../game/feedback/feedback";
import { CardBurst } from "../game/motion/CardBurst";
import { makeBurst, type BurstCard } from "../game/motion/burst";
import { boxOf, flash, pileElement, reducedMotion } from "../game/motion/motion";
import type { Ending } from "./ending";

/** Taps this soon were meant for the game, in ms: a double tap must not skip it all. */
const DEAF_MS = 600;
/** With less motion there is nothing to wait for but a look at the table, in ms. */
const STILL_MS = 1200;

const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && target.matches("input, textarea, select");

/** The end of a game, over the table: the winning stack lights up, cards burst from it, and `onDone` brings the result. A tap or a key skips it. */
export function Celebration({ ending, onDone }: Readonly<{ ending: Ending; onDone: () => void }>) {
  const [cards, setCards] = useState<BurstCard[]>([]);
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = performance.now();
    const still = reducedMotion();
    const land = setTimeout(
      () => {
        if (ending.sound) feedback(ending.sound);
        if (ending.wonAt) flash(boxOf(pileElement(ending.wonAt)), !still);
        const from = boxOf(pileElement(ending.from));
        if (ending.celebrate && !still && from) setCards(makeBurst(from, ending.wonAt ? 20 : 10, globalThis.innerHeight));
      },
      still ? 0 : ending.landsAt,
    );
    const done = setTimeout(onDone, still ? STILL_MS : ending.endsAt);
    return () => {
      clearTimeout(land);
      clearTimeout(done);
    };
  }, [ending, onDone]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      if (performance.now() - startedAt.current > DEAF_MS) onDone();
    };
    globalThis.addEventListener("keydown", onKey);
    return () => globalThis.removeEventListener("keydown", onKey);
  }, [onDone]);

  return (
    <div
      data-ending
      className="fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
      onClick={() => {
        if (performance.now() - startedAt.current > DEAF_MS) onDone();
      }}
    >
      <CardBurst cards={cards} />
    </div>
  );
}
