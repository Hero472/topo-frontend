import { useLayoutEffect, type RefObject } from "react";

/** The narrowest a card on the table gets, in px. */
const MIN_CARD = 32;

/** The draw pile is always there, and as wide as a card. */
const cardWidthIn = (table: HTMLElement) => table.querySelector<HTMLElement>("[data-pile=draw]")?.offsetWidth || MIN_CARD;

/**
 * What gives way when the table is bigger than the screen, in this order,
 * each from how it normally is to as far as it goes.
 */
const steps: { name: string; from: number; to: number | ((table: HTMLElement) => number) }[] = [
  // Stacks close up, as far as every rank can still be read.
  { name: "--squeeze", from: 0, to: 1 },
  // Scales close up more: they always run A, 2, 3..., so the top card tells the rest.
  { name: "--squeeze-scales", from: 0, to: 1 },
  // Cards get smaller, down to what a finger can still pick.
  { name: "--fit", from: 1, to: (table) => Math.min(1, MIN_CARD / cardWidthIn(table)) },
];
/** Halvings when looking for the least that fits: to 1/32 of a step. */
const PRECISION = 5;

function fitTable(table: HTMLElement): void {
  const fits = () => 
    document.documentElement.scrollHeight <= globalThis.innerHeight && table.scrollWidth <= table.clientWidth;
  for (const { name, from } of steps) table.style.setProperty(name, String(from));

  for (const { name, from, to: end } of steps) {
    if (fits()) return;
    const to = typeof end === "number" ? end : end(table);
    const set = (part: number) => table.style.setProperty(name, String(from + (to - from) * part));
    set(1);
    if (!fits()) continue;
    let tooLittle = 0;
    let enough = 1;
    for (let i = 0; i < PRECISION; i++) {
      const middle = (tooLittle + enough) / 2;
      set(middle);
      if (fits()) enough = middle;
      else tooLittle = middle;
    }
    set(enough);
    return;
  }
}

/** Keeps the whole table on the screen, without scrolling, as stacks grow. `game` is what it shows: a new one is fitted again. */
export function useFitTable(table: RefObject<HTMLElement | null>, game: unknown, enabled: boolean): void {
  // Before the paint, and before cards in flight look up where they land.
  useLayoutEffect(() => {
    if (!enabled) return;
    const fit = () => table.current && fitTable(table.current);
    fit();
    globalThis.addEventListener("resize", fit);
    return () => globalThis.removeEventListener("resize", fit);
  }, [table, game, enabled]);
}
