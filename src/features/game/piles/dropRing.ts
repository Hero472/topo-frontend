/** The ring a pile shows while a card is dragged over it. */
export function dropRing(dragOver: boolean): string {
  return dragOver ? "ring-2 ring-brand-primary ring-offset-2 ring-offset-background-primary" : "";
}
