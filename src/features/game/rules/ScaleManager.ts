import { ACE, MAX_SCALES, scaleAccepts, type Card, type Scale } from "../../../net";

/**
 * The scales in the center, read the way the server's `ScaleManager`
 * (topo/src/core/game/scale/scale_manager.rs) reads them. `scales` is
 * `GameView.scales`: one slot per scale, null where none is open.
 */
export const ScaleManager = {
  /** Whether `card` can go on scale `idx`: an open one that accepts it, or a free slot for an Ace. */
  canPlaceOnScale(scales: readonly (Scale | null)[], idx: number, card: Card): boolean {
    if (idx < 0 || idx >= MAX_SCALES) return false;
    return scaleAccepts(scales[idx] ?? null, card);
  },

  /** Whether `card` fits any scale, or opens one if it is an Ace. */
  fitsAnywhere(scales: readonly (Scale | null)[], card: Card): boolean {
    return Array.from({ length: MAX_SCALES }, (_, idx) => idx).some((idx) =>
      ScaleManager.canPlaceOnScale(scales, idx, card),
    );
  },

  /** Where the server opens a scale for an Ace that names none: the first free slot. */
  openScale(scales: readonly (Scale | null)[], card: Card): number | null {
    return card.value === ACE ? ScaleManager.firstFreeScale(scales) : null;
  },

  // Not in the server: what the table shows.

  firstFreeScale(scales: readonly (Scale | null)[]): number | null {
    for (let idx = 0; idx < MAX_SCALES; idx++) if (!scales[idx]) return idx;
    return null;
  },

  lastOccupiedScale(scales: readonly (Scale | null)[]): number {
    return scales.reduce((last, scale, idx) => (scale ? idx : last), -1);
  },

  /** Every slot up to the last open scale, plus the first free one, so there is always room for an Ace. */
  visibleScaleIndices(scales: readonly (Scale | null)[]): number[] {
    const shown = new Set<number>();
    for (let idx = 0; idx <= ScaleManager.lastOccupiedScale(scales); idx++) shown.add(idx);
    const free = ScaleManager.firstFreeScale(scales);
    if (free !== null) shown.add(free);
    return [...shown].sort((a, b) => a - b);
  },
};
