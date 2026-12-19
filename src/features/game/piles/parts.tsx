import { cn } from "../../../shared/lib/cn";
import { cardWidth, type CardSize } from "../cards/cardWidth";

/** Where a pile goes when it has no cards: an outline the size of a card. */
export function EmptySlot({ label, size }: Readonly<{ label: string; size?: CardSize }>) {
  return (
    <div
      className={cn(
        cardWidth(size),
        "flex aspect-[5/7] items-center justify-center rounded-[7%/5%] border-2 border-dashed border-border-secondary",
        "bg-background-sunken/40 px-1 text-center text-[10px] leading-tight font-medium text-foreground-quaternary sm:text-xs",
      )}
    >
      {label}
    </div>
  );
}

/** How many cards a pile holds, in the top card's free corner (the rank sits top left). */
export function CountBadge({ count }: Readonly<{ count: number }>) {
  return (
    <span className="pointer-events-none absolute top-1 right-1 z-20 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-foreground-inverse tabular-nums shadow ring-2 ring-background-primary">
      {count}
    </span>
  );
}
