import type { ReactNode } from "react";
import { t } from "../../../shared/i18n";
import { cn } from "../../../shared/lib/cn";
import type { Hint } from "../play/PlayContext";
import { ClockIcon, TrophyIcon } from "../../../shared/ui";
import { cardWidth, type CardSize } from "../cards/cardWidth";

/** Where a pile goes when it has no cards: an outline the size of a card. */
export function EmptySlot({ label, size }: Readonly<{ label: string; size?: CardSize }>) {
  return (
    <div
      className={cn(
        cardWidth(size),
        "flex aspect-[5/7] items-center justify-center rounded-[7%/5%] border-2 border-dashed border-border-secondary",
        "bg-background-sunken/40 px-1 text-center text-[length:min(12px,calc(var(--card)*0.17))] leading-tight font-medium text-foreground-quaternary",
      )}
    >
      {label}
    </div>
  );
}

/** A number about a pile, such as how many cards it holds. It hangs off the corner, so the top card stays readable. */
export function CornerBadge({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <span className="pointer-events-none absolute -top-2.5 -right-2.5 z-20 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-foreground-inverse tabular-nums shadow ring-2 ring-background-primary">
      {children}
    </span>
  );
}

/**
 * A mark under a pile the picked card can go to, when going there does more
 * than move it: a clock if it ends your turn, a trophy if it wins. The table
 * says what the marks mean, over your side; words wouldn't fit four side by side.
 */
export function HintLabel({ hint }: Readonly<{ hint: Hint | null }>) {
  if (hint !== "endsTurn" && hint !== "wins") return null;
  const wins = hint === "wins";
  return (
    <span
      role="img"
      aria-label={t(wins ? "board.wins" : "board.endsTurn")}
      className={cn(
        "pointer-events-none absolute -bottom-2 left-1/2 z-30 flex size-5 -translate-x-1/2 items-center justify-center rounded-full text-xs shadow ring-2 ring-background-primary",
        wins ? "bg-state-success text-foreground-inverse" : "bg-wood-800 text-brand-secondary",
      )}
    >
      {wins ? <TrophyIcon /> : <ClockIcon />}
    </span>
  );
}
