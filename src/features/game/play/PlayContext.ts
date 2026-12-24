import { createContext, useContext } from "react";
import type { CardDropEvent } from "../drag/useDropTarget";

/** How a pile lights up while a card is picked: a legal target, one that ends your turn or wins, or the draw pile to tap. */
export type Hint = "move" | "endsTurn" | "wins" | "draw";

/** What the piles may do: the table fills it in on your turn; elsewhere nothing moves. */
export interface Play {
  /** The card at `index` in pile `stackId` can be picked up: it is yours and has somewhere to go. */
  canPick(stackId: string, index: number): boolean;
  /** That card is the one picked (tapped or being dragged). */
  isPicked(stackId: string, index: number): boolean;
  hint(stackId: string): Hint | null;
  /** Some lit pile ends your turn, or wins: the table says so in words. */
  note: "endsTurn" | "wins" | null;
  /**
   * A tap on a card (`index`) or on a pile (`null`); an id of "" is the table
   * itself. False if it meant nothing to the game, so the pile may use it.
   */
  tap(stackId: string, index: number | null): boolean;
  /** A lesson points at this: the card at `index`, or the pile itself (`null`). */
  cue?(stackId: string, index: number | null): boolean;
  /** One of your cards that can't move was tapped. True if the tap deserves a "no"; it also points out the draw pile if that comes first. */
  nudge(stackId: string, index: number): boolean;
  /** A card was let go over a pile. False if it can't go there. */
  drop(event: CardDropEvent): boolean;
}

export const readOnlyPlay: Play = {
  canPick: () => false,
  isPicked: () => false,
  hint: () => null,
  note: null,
  tap: () => false,
  nudge: () => false,
  drop: () => false,
};

export const PlayContext = createContext<Play>(readOnlyPlay);

export const usePlay = () => useContext(PlayContext);
