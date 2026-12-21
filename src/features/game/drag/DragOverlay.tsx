import PlayingCard from "../board/PlayingCard";
import { useDragStore } from "./useDragStore";

/** The card in your hand: under the pointer while dragged, and where you let it go until the server answers. */
export default function DragOverlay() {
  const { dragging, held, card, x, y } = useDragStore();

  if (!(dragging || held) || !card) return null;

  return (
    <div className="pointer-events-none fixed z-50 -translate-1/2" style={{ left: x, top: y }}>
      <div data-dragged className={dragging ? "animate-lift scale-110 rotate-3 shadow-lg motion-reduce:animate-none" : undefined}>
        <PlayingCard card={card} />
      </div>
    </div>
  );
}
