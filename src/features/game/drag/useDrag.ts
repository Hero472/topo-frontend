import { useCallback } from "react";
import type { CardView } from "../../../net";
import { useDragStore } from "./useDragStore";
import type { CardDropEvent } from "./useDropTarget";

/** How far the pointer moves before a press becomes a drag, in px. Less is a tap. */
const DRAG_THRESHOLD = 6;

interface UseDragOptions {
  card: CardView;
  stackId: string;
  /** Where the card sits in its pile. */
  index: number;
  enabled?: boolean;
  onDrop?: (event: CardDropEvent) => void;
  /** The card was pressed and let go without moving. */
  onTap?: () => void;
}

/** Pick a card up with the mouse or a finger and drop it on a pile; or just tap it. */
export function useDrag({ card, stackId, index, enabled = true, onDrop, onTap }: UseDragOptions) {
  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || e.button !== 0) return;
      e.preventDefault();

      const target = e.currentTarget;
      const pointerId = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      target.setPointerCapture(pointerId);
      const store = useDragStore.getState;

      function handleMove(ev: PointerEvent) {
        if (!dragging) {
          if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < DRAG_THRESHOLD) return;
          dragging = true;
          store().startDrag(card, stackId, index, ev.clientX, ev.clientY);
        }
        store().move(ev.clientX, ev.clientY);
      }

      function handleUp() {
        const drag = store();
        if (!dragging) onTap?.();
        else if (drag.hoverStackId) {
          onDrop?.({ card, sourceStackId: stackId, sourceIndex: index, targetStackId: drag.hoverStackId });
        }
        finish();
      }

      function finish() {
        if (dragging) store().endDrag();
        if (target.hasPointerCapture(pointerId)) target.releasePointerCapture(pointerId);
        globalThis.removeEventListener("pointermove", handleMove);
        globalThis.removeEventListener("pointerup", handleUp);
        globalThis.removeEventListener("pointercancel", finish);
      }

      globalThis.addEventListener("pointermove", handleMove);
      globalThis.addEventListener("pointerup", handleUp);
      globalThis.addEventListener("pointercancel", finish);
    },
    [card, stackId, index, enabled, onDrop, onTap],
  );

  return { onPointerDown };
}
