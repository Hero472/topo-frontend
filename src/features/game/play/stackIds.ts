import type { Source, Target } from "../rules/moves";

/**
 * Every pile on the table has an id; your own piles have no prefix, the
 * opponent's start with "opponent-". Side stacks and scales count from 1:
 * "hand", "personal", "side-1".."side-4", "center-1".."center-8", "draw".
 */
export const DRAW_PILE = "draw";

const numbered = (id: string, prefix: string): number | null => {
  if (!id.startsWith(prefix)) return null;
  const n = Number(id.slice(prefix.length));
  return Number.isInteger(n) && n >= 1 ? n - 1 : null;
};

/** The card at `index` in your pile `stackId`, as a move's source; null if you can't move from there. */
export function sourceOf(stackId: string, index: number): Source | null {
  if (stackId === "hand") return { from: "hand", index };
  if (stackId === "personal") return { from: "personal" };
  const stack = numbered(stackId, "side-");
  return stack === null ? null : { from: "side", stack };
}

/** Pile `stackId` as a move's target; null if nothing can be put there. */
export function targetOf(stackId: string): Target | null {
  const index = numbered(stackId, "center-");
  if (index !== null) return { to: "scale", index };
  const stack = numbered(stackId, "side-");
  return stack === null ? null : { to: "side", stack };
}

/** The id of the pile a target is. */
export function targetId(target: Target): string {
  return target.to === "scale" ? `center-${target.index + 1}` : `side-${target.stack + 1}`;
}
