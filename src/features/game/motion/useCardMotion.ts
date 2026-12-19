import { useRef } from "react";
import { isFaceUp, useRoomEvent } from "../../../net";
import { feedback } from "../feedback/feedback";
import { pileOf } from "../play/stackIds";
import { boxOf, cardElement, flash, fly, pileElement, takeHeld } from "./motion";

/** Your own cards go quickly; the opponent's slowly enough to follow. In ms. */
const YOURS_MS = 260;
const THEIRS_MS = 480;
/** Cards that leave together set off one after the other. */
const STAGGER_MS = 90;

/** Moves cards across the table as the server reports them. `you` is your seat, or null when watching. */
export function useCardMotion(you: number | null): void {
  const lastStart = useRef(0);
  const near = you ?? 0;

  useRoomEvent((event) => {
    if (document.hidden) return;

    if (event.type === "scale_completed") {
      flash(boxOf(pileElement(pileOf({ zone: "scale", scale: event.scale }, near))), true);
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
      const hidden = from.zone === "dealer" || (from.zone === "hand" && !yours && from.seat !== near);
      if (from.zone === "dealer") setTimeout(() => feedback("draw"), startAt - now);
      fly(
        {
          card,
          from: start,
          to: { ...end, height: end.width * 1.4 },
          flip: hidden && isFaceUp(card),
          delay: startAt - now,
          duration: yours ? YOURS_MS : THEIRS_MS,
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
