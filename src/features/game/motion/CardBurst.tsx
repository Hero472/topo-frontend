import { useLayoutEffect, useRef } from "react";
import PlayingCard from "../board/PlayingCard";
import type { BurstCard } from "./burst";

/** Cards thrown up in the air, spinning and falling off the screen. */
export function CardBurst({ cards }: Readonly<{ cards: BurstCard[] }>) {
  return cards.map((card, i) => <ThrownCard key={i} thrown={card} />);
}

function ThrownCard({ thrown }: Readonly<{ thrown: BurstCard }>) {
  const ref = useRef<HTMLDivElement>(null);
  const { card, left, top, width } = thrown;

  useLayoutEffect(() => {
    const { keyframes, delay, duration } = thrown;
    const flight = ref.current?.animate(keyframes, { delay, duration, fill: "forwards" });
    // Not there until it sets off.
    const wait = ref.current?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: delay });
    return () => {
      flight?.cancel();
      wait?.cancel();
    };
  }, [thrown]);

  return (
    <div ref={ref} data-thrown className="pointer-events-none absolute will-change-transform" style={{ left, top, width }}>
      <PlayingCard card={card} style={{ width }} />
    </div>
  );
}
