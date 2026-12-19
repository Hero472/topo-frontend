import { useLayoutEffect, useRef } from "react";
import PlayingCard from "../board/PlayingCard";
import { useMotionStore, type Flash, type Flight } from "./useMotionStore";

/** The cards on the move and the piles that light up, drawn over the table. */
export function MotionLayer() {
  const { flights, flashes } = useMotionStore();
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {flashes.map((flash) => (
        <FlashRing key={flash.id} flash={flash} />
      ))}
      {flights.map((flight) => (
        <FlyingCard key={flight.id} flight={flight} />
      ))}
    </div>
  );
}

function FlyingCard({ flight }: Readonly<{ flight: Flight }>) {
  const ref = useRef<HTMLDivElement>(null);
  const turn = useRef<HTMLDivElement>(null);
  const { card, to, flip } = flight;

  // Before the first paint, so the card never shows at its end first.
  useLayoutEffect(() => {
    const { from, to, flip, delay, duration, onLand, id } = flight;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const scale = from.width / to.width;
    const timing: KeyframeAnimationOptions = { duration, delay, easing: "cubic-bezier(0.3, 0.1, 0.2, 1)", fill: "both" };

    const move = ref.current?.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
        // Lifted off the felt halfway.
        { transform: `translate(${dx * 0.4}px, ${dy * 0.4}px) scale(${((scale + 1) / 2) * 1.12})`, offset: 0.5 },
        { transform: "none" },
      ],
      timing,
    );
    const over = flip ? turn.current?.animate([{ transform: "rotateY(180deg)" }, { transform: "none" }], timing) : undefined;
    if (move) {
      move.onfinish = () => {
        useMotionStore.getState().remove(id);
        onLand?.();
      };
    }
    return () => {
      move?.cancel();
      over?.cancel();
    };
  }, [flight]);

  const size = { width: to.width };
  return (
    <div ref={ref} data-flying className="absolute perspective-distant" style={{ left: to.left, top: to.top, ...size }}>
      <div ref={turn} className="relative transform-3d">
        <div className="backface-hidden">
          <PlayingCard card={card} style={size} />
        </div>
        {flip && (
          <div className="absolute inset-0 rotate-y-180 backface-hidden">
            <PlayingCard card={{ deck: card.deck }} style={size} />
          </div>
        )}
      </div>
    </div>
  );
}

function FlashRing({ flash }: Readonly<{ flash: Flash }>) {
  const { id, box, big } = flash;
  return (
    <div
      className={`absolute rounded-lg ring-4 ring-brand-primary ${big ? "animate-burst bg-brand-primary/40" : "animate-flash"}`}
      style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
      onAnimationEnd={() => useMotionStore.getState().remove(id)}
    />
  );
}
