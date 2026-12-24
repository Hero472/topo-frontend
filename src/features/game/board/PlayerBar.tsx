import { t } from "../../../shared/i18n";
import { cn } from "../../../shared/lib/cn";
import { Badge } from "../../../shared/ui";

interface Props {
  name: string;
  /** This bar is yours. */
  you?: boolean;
  connected?: boolean;
  /** It is this player's turn. */
  active: boolean;
  /** Time left in the turn (null: there is no clock), and the turn's full length, in ms. */
  msLeft: number | null;
  turnMs: number;
}

/** A player's name above (or below) their side, and while it is their turn, the clock running down. */
export function PlayerBar({ name, you = false, connected = true, active, msLeft, turnMs }: Readonly<Props>) {
  const seconds = msLeft === null ? null : Math.ceil(msLeft / 1000);
  const hurry = active && seconds !== null && seconds <= 5;

  return (
    <div
      className={cn(
        "relative flex w-full items-center gap-2 overflow-hidden rounded-xl px-2.5 py-1.5 transition-colors",
        active && you && "animate-your-turn motion-reduce:animate-none",
        // Brass is yours; the opponent's turn has a quieter light, so the two can't be confused.
        active && you && "bg-brand-tertiary ring-1 ring-brand-primary/60",
        active && !you && "bg-foreground-tertiary/10 ring-1 ring-foreground-tertiary/40",
        !active && "bg-background-secondary/60",
      )}
    >
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
          active && you ? "bg-brand-primary text-foreground-inverse" : "bg-border-secondary text-foreground-primary",
          active && !you && "ring-1 ring-foreground-tertiary/60",
        )}
        aria-hidden="true"
      >
        {name.charAt(0).toUpperCase()}
      </span>
      <span className="flex min-w-0 flex-1 items-baseline gap-1 text-sm font-semibold text-foreground-primary">
        <span className="truncate">{name}</span>
        {you && <span className="shrink-0 font-normal text-foreground-tertiary">({t("table.seat.you")})</span>}
      </span>
      {!connected && <Badge tone="warning">{t("table.seat.away")}</Badge>}
      {active && (
        <span className="flex shrink-0 items-baseline gap-2" aria-live="off">
          <span className={cn("text-xs font-bold uppercase tracking-wider", you ? "text-brand-primary" : "text-foreground-tertiary")}>
            {you ? t("table.game.yourTurn") : t("table.game.playing")}
          </span>
          {seconds !== null && (
            <span
              className={cn(
                "min-w-[3ch] text-right font-mono text-sm font-semibold tabular-nums",
                hurry ? "animate-pulse text-state-error" : "text-foreground-primary",
              )}
            >
              {seconds}s
            </span>
          )}
        </span>
      )}
      {active && msLeft !== null && turnMs > 0 && (
        <span
          className={cn(
            "absolute bottom-0 left-0 h-0.5 transition-[width] duration-300 ease-linear",
            hurry ? "bg-state-error" : you ? "bg-brand-primary" : "bg-foreground-tertiary",
          )}
          style={{ width: `${Math.min(100, (msLeft / turnMs) * 100)}%` }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
