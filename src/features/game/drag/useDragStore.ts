import { create } from "zustand";
import type { CardView } from "../../../net";

interface DragState {
  dragging: boolean;
  /** Let go over a pile and waiting for the server: the card stays where it was dropped. */
  held: boolean;
  card: CardView | null;
  sourceStackId: string | null;
  /** Where the card sits in its pile. */
  sourceIndex: number;
  x: number;
  y: number;
  hoverStackId: string | null;
  startDrag(card: CardView, stackId: string, index: number, x: number, y: number): void;
  move(x: number, y: number): void;
  setHover(stackId: string | null): void;
  hold(): void;
  endDrag(): void;
}

const idle = { dragging: false, held: false, card: null, sourceStackId: null, sourceIndex: 0, x: 0, y: 0, hoverStackId: null };

export const useDragStore = create<DragState>((set) => ({
  ...idle,
  startDrag: (card, stackId, index, x, y) =>
    set({ dragging: true, held: false, card, sourceStackId: stackId, sourceIndex: index, x, y, hoverStackId: null }),
  move: (x, y) => set({ x, y }),
  setHover: (stackId) => set({ hoverStackId: stackId }),
  hold: () => set({ dragging: false, held: true, hoverStackId: null }),
  endDrag: () => set(idle),
}));
