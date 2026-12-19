import { useEffect, useRef } from "react";
import { useDragStore } from "./useDragStore";
import type { CardView } from "../../../net";

export interface CardDropEvent {
  card: CardView;
  sourceStackId: string;
  /** Where the card sat in its pile. */
  sourceIndex: number;
  targetStackId: string;
}

/** Makes a pile notice a card dragged over it. The store keeps which pile that is: one at most. */
export function useDropTarget(stackId: string) {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useDragStore((s) => s.dragging);
  const dragOver = useDragStore((s) => s.dragging && s.hoverStackId === stackId);

  useEffect(() => {
    if (!dragging) return;
    // Straight from the store, so a pile renders only when the card enters or leaves it.
    return useDragStore.subscribe(({ dragging, sourceStackId, x, y, hoverStackId, setHover }) => {
      const rect = ref.current?.getBoundingClientRect();
      if (!dragging || !rect || sourceStackId === stackId) return;
      const inside = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
      if (inside && hoverStackId !== stackId) setHover(stackId);
      // Only its own hover: the card may be over the next pile already.
      else if (!inside && hoverStackId === stackId) setHover(null);
    });
  }, [dragging, stackId]);

  return { ref, dragOver };
}
