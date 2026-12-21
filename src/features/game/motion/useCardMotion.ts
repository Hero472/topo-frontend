import { useRef } from "react";
import { isFaceUp, useRoomEvent, type DealerView } from "../../../net";
import { feedback } from "../feedback/feedback";
import { DISCARD_PILE, DRAW_PILE, pileOf } from "../play/stackIds";
import { boxOf, cardElement, flash, fly, pileElement, takeHeld } from "./motion";
import type { Box } from "./useMotionStore";

/** Your own cards go quickly; the opponent's slowly enough to follow. In ms. */
export const CARD_TRAVEL_MS = { yours: 260, theirs: 480 };
/** Cards that leave together set off one after the other. */
const STAGGER_MS = 90;
/** A finished scale going to the discard, and the discard going back under the draw pile. */
const PILE_MS = 420;

/** Moves cards across the table as the server reports them. `you` is your seat, or null when watching. */
export function useCardMotion(you: number | null): void {
  const lastStart = useRef(0);
  /** When the last card played lands on its scale. */
  const scaleLands = useRef(0);
  /** A scale just finished: where it was, until the discard that has its cards arrives. */
  const finished = useRef<Box | null>(null);
  const near = you ?? 0;

  /** The dealer is about to change: a finished scale goes to the discard, or the discard back to the draw pile. */
  const movePiles = ({ discard, preview }: DealerView) => {
    const scale = finished.current;
    finished.current = null;
    // An older server doesn't send the discard.
    if (!discard) return;
    const top = discard.at(-1);
    const shown = boxOf(cardElement(DISCARD_PILE, null));
    const duration = PILE_MS;

    requestAnimationFrame(() => {
      const delay = Math.max(0, scaleLands.current - performance.now());
      if (top) {
        const landing = cardElement(DISCARD_PILE, null);
        const to = boxOf(landing);
        if (scale && to) fly({ card: top, under: discard.slice(-4, -1), from: scale, to, flip: false, delay, duration }, landing);
        return;
      }
      const to = boxOf(cardElement(DRAW_PILE, null));
      const deck = preview.at(-1);
      if (!to || !deck) return;
      if (shown) fly({ card: { deck }, from: shown, to, flip: false, delay: 0, duration }, null);
      // Finished and shuffled back in the same move.
      if (scale) fly({ card: { deck }, from: scale, to, flip: false, delay, duration }, null);
    });
  };

  useRoomEvent((event) => {
    if (document.hidden) {
      finished.current = null;
      return;
    }

    if (event.type === "scale_completed") {
      finished.current = boxOf(pileElement(pileOf({ zone: "scale", scale: event.scale }, near)));
      flash(finished.current, true);
      return;
    }
    if (event.type === "dealer_updated") {
      movePiles(event.dealer);
      return;
    }
    if (event.type !== "card_moved") return;

    // The table still shows how things were before this event; it is redrawn right after.
    const { from, to, card } = event;
    const source = pileOf(from, near);
    const target = pileOf(to, near);
    const index = from.zone === "hand" ? from.index : null;
    const held = takeHeld(source, index);
    const start = held ?? boxOf(cardElement(source, index)) ?? boxOf(pileElement(source));
    const pileBefore = boxOf(pileElement(target));
    const seat = "seat" in from ? from.seat : "seat" in to ? to.seat : null;
    const yours = seat !== null && seat === you;

    requestAnimationFrame(() => {
      const landing = cardElement(target, to.zone === "hand" ? to.index : null);
      // A card that completes a scale is gone with it already: it goes where the scale was.
      // And a drawn card may have been played on at once: it goes to the end of the hand.
      const end = boxOf(landing ?? (to.zone === "hand" ? cardElement(target, null) : null)) ?? pileBefore;
      if (!start || !end) return;

      const now = performance.now();
      const startAt = Math.max(now, lastStart.current + STAGGER_MS);
      lastStart.current = startAt;
      const duration = CARD_TRAVEL_MS[yours ? "yours" : "theirs"];
      if (to.zone === "scale") scaleLands.current = startAt + duration;
      const hidden = from.zone === "dealer" || (from.zone === "hand" && !yours && from.seat !== near);
      if (from.zone === "dealer") setTimeout(() => feedback("draw"), startAt - now);
      fly(
        {
          card,
          from: start,
          to: { ...end, height: end.width * 1.4 },
          flip: hidden && isFaceUp(card),
          delay: startAt - now,
          duration,
          onLand: () => {
            if (to.zone === "hand") return;
            feedback(yours ? "place" : "theirs");
            // Show where the opponent's card went, for a moment.
            if (!yours) flash(boxOf(cardElement(target, null)));
          },
        },
        landing,
      );
    });
  });
}
