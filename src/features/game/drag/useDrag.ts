import { useCallback } from "react";
import type { CardView } from "../../../net";
import { feedback } from "../feedback/feedback";
import { returnDragged } from "../motion/motion";
import { useDragStore } from "./useDragStore";
import type { CardDropEvent } from "./useDropTarget";

/** How far the pointer moves before a press becomes a drag, in px. Less is a tap. */
const DRAG_THRESHOLD = 6;

/** A finger would cover the card, so it floats this far above it, in px. The card is what lands, not the finger. */
const TOUCH_LIFT = 44;

interface UseDragOptions {
  card: CardView;
  stackId: string;
  /** Where the card sits in its pile. */
  index: number;
  enabled?: boolean;
  /** Let go over a pile; false if the card can't go there, and it slides back. */
  onDrop?: (event: CardDropEvent) => boolean;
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
      const lift = e.pointerType === "touch" ? TOUCH_LIFT : 0;
      let dragging = false;
      target.setPointerCapture(pointerId);
      const store = useDragStore.getState;

      function handleMove(ev: PointerEvent) {
        if (!dragging) {
          if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < DRAG_THRESHOLD) return;
          dragging = true;
          feedback("pick");
          store().startDrag(card, stackId, index, ev.clientX, ev.clientY - lift);
        }
        store().move(ev.clientX, ev.clientY - lift);
      }

      function handleUp() {
        release();
        if (!dragging) {
          onTap?.();
          return;
        }
        const target = store().hoverStackId;
        const sent = target !== null && onDrop?.({ card, sourceStackId: stackId, sourceIndex: index, targetStackId: target });
        if (sent) {
          store().hold();
          return;
        }
        // Let go over nothing, it was only put back; over a pile, the pile said no.
        if (target !== null) feedback("refused");
        returnDragged();
      }

      function handleCancel() {
        release();
        if (dragging) returnDragged();
      }

      function release() {
        if (target.hasPointerCapture(pointerId)) target.releasePointerCapture(pointerId);
        globalThis.removeEventListener("pointermove", handleMove);
        globalThis.removeEventListener("pointerup", handleUp);
        globalThis.removeEventListener("pointercancel", handleCancel);
      }

      globalThis.addEventListener("pointermove", handleMove);
      globalThis.addEventListener("pointerup", handleUp);
      globalThis.addEventListener("pointercancel", handleCancel);
    },
    [card, stackId, index, enabled, onDrop, onTap],
  );

  return { onPointerDown };
}
