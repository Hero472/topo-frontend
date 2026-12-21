import { create } from "zustand";
import type { CardView } from "../../../net";

/** A place on the screen, in px from its top left corner. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A card on its way from one place to another. */
export interface Flight {
  id: number;
  card: CardView;
  from: Box;
  to: Box;
  /** It leaves face down and turns over on the way. */
  flip: boolean;
  /** The rest of a squared pile that moves as one, nearest last. `card`, its top, shows once it sets off. */
  under?: CardView[];
  /** In ms. */
  delay: number;
  duration: number;
  onLand?: () => void;
}

/** A ring of light around a pile, for a moment. */
export interface Flash {
  id: number;
  box: Box;
  big: boolean;
}

interface MotionState {
  flights: Flight[];
  flashes: Flash[];
  addFlight(flight: Omit<Flight, "id">): void;
  addFlash(flash: Omit<Flash, "id">): void;
  /** A flight or a flash is over. */
  remove(id: number): void;
}

let nextId = 0;

/** What is moving over the table right now; drawn by `MotionLayer`. */
export const useMotionStore = create<MotionState>((set) => ({
  flights: [],
  flashes: [],
  addFlight: (flight) => set((s) => ({ flights: [...s.flights, { ...flight, id: nextId++ }] })),
  addFlash: (flash) => set((s) => ({ flashes: [...s.flashes, { ...flash, id: nextId++ }] })),
  remove: (id) => set((s) => ({ flights: s.flights.filter((f) => f.id !== id), flashes: s.flashes.filter((f) => f.id !== id) })),
}));
