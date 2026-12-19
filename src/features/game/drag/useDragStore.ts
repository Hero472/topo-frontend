import { create } from "zustand";
import type { CardView } from "../../../net";

interface DragState {
  dragging: boolean;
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
  endDrag(): void;
}

const idle = { dragging: false, card: null, sourceStackId: null, sourceIndex: 0, x: 0, y: 0, hoverStackId: null };

export const useDragStore = create<DragState>((set) => ({
  ...idle,
  startDrag: (card, stackId, index, x, y) =>
    set({ dragging: true, card, sourceStackId: stackId, sourceIndex: index, x, y, hoverStackId: null }),
  move: (x, y) => set({ x, y }),
  setHover: (stackId) => set({ hoverStackId: stackId }),
  endDrag: () => set(idle),
}));
