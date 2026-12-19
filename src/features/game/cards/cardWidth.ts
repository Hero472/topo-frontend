/** How big a card is drawn: xs for the opponent's side (smaller only on phones, less so on tall ones), sm on the table, md for your hand. */
export type CardSize = "xs" | "sm" | "md";

const widths: Record<CardSize, string> = {
  xs: "w-10 sm:w-12 max-md:tall:w-13 md:w-20", // 40px (52px if tall) -> 48px -> 80px (as sm from md up)
  sm: "w-14 sm:w-16 md:w-20", // 56px -> 64px -> 80px
  md: "w-16 sm:w-20 md:w-24 lg:w-28", // 64px -> 80px -> 96px -> 112px
};

/** A card's width at each screen size; piles use it to size their slots. */
export function cardWidth(size: CardSize = "md"): string {
  return widths[size];
}
