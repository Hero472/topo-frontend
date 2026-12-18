/** A card's width at each screen size; piles use it to size their slots. */
export function cardWidth(small = false): string {
  return small
    ? "w-14 sm:w-16 md:w-20" // 56px -> 64px -> 80px
    : "w-16 sm:w-20 md:w-24 lg:w-28"; // 64px -> 80px -> 96px -> 112px
}
