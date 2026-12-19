import { useDragStore } from "../drag/useDragStore";
import { useMotionStore, type Box, type Flight } from "./useMotionStore";

/** How long a card takes to slide back where it came from, in ms. */
const RETURN_MS = 220;

export const reducedMotion = () => globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The pile with this id, as it is on screen now. */
export const pileElement = (stackId: string): HTMLElement | null => document.querySelector(`[data-pile="${stackId}"]`);

/** A card of a pile: the one at `index`, or the last one. */
export function cardElement(stackId: string, index: number | null): HTMLElement | null {
  const cards = pileElement(stackId)?.querySelectorAll<HTMLElement>("[data-card]");
  if (!cards) return null;
  return [...cards].at(index ?? -1) ?? null;
}

export function boxOf(element: Element | null): Box | null {
  if (!element) return null;
  const { left, top, width, height } = element.getBoundingClientRect();
  return width > 0 ? { left, top, width, height } : null;
}

/**
 * Sends a card from one place to another, hiding the real card it stands for
 * until it lands. For people who ask for less motion it lands at once.
 */
export function fly(flight: Omit<Flight, "id">, hide: HTMLElement | null): void {
  if (reducedMotion()) {
    flight.onLand?.();
    return;
  }
  hide?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: flight.delay + flight.duration });
  useMotionStore.getState().addFlight(flight);
}

/** Lights up the edge of a place for a moment. */
export function flash(box: Box | null, big = false): void {
  if (box) useMotionStore.getState().addFlash({ box, big });
}

const draggedCard = () => boxOf(document.querySelector("[data-dragged]"));

/**
 * The dropped card the server has just accepted: where it was let go, so it
 * goes on from there. Null if the move wasn't a drop.
 */
export function takeHeld(stackId: string, index: number | null): Box | null {
  const drag = useDragStore.getState();
  if (!drag.held || drag.sourceStackId !== stackId || (index !== null && drag.sourceIndex !== index)) return null;
  const box = draggedCard();
  drag.endDrag();
  return box;
}

/** Ends a drag that led nowhere: the card slides back to its pile. */
export function returnDragged(): void {
  const { card, sourceStackId, sourceIndex, endDrag } = useDragStore.getState();
  const from = draggedCard();
  const home = sourceStackId ? pileElement(sourceStackId)?.querySelector<HTMLElement>(`[data-card="${sourceIndex}"]`) ?? null : null;
  const to = boxOf(home);
  endDrag();
  if (card && from && to) fly({ card, from, to, flip: false, delay: 0, duration: RETURN_MS }, home);
}

/** A small "no": the card shakes in place. */
export function shake(element: HTMLElement): void {
  if (reducedMotion()) return;
  const steps = [0, -5, 5, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` }));
  element.animate(steps, { duration: 260 });
}
