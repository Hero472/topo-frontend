import { useId } from "react";
import { t, useLanguage } from "../../shared/i18n";
import { cn } from "../../shared/lib/cn";
import { ClockIcon } from "../../shared/ui";
import { formatTurnTime, TURN_CHOICES } from "./turnTime";

interface TurnTimePickerProps {
  value: number;
  onChange: (seconds: number) => void;
  className?: string;
}

/** Four chips for the time each turn gets. Real radio buttons, so arrow keys work. */
export function TurnTimePicker({ value, onChange, className }: Readonly<TurnTimePickerProps>) {
  useLanguage();
  const name = useId();

  return (
    <fieldset className={cn("flex flex-col gap-2", className)}>
      <legend className="mb-2 flex items-center gap-1.5 text-sm font-medium text-foreground-tertiary">
        <ClockIcon aria-hidden="true" />
        {t("turnTime.label")}
      </legend>
      <div className="grid grid-cols-4 gap-2">
        {TURN_CHOICES.map((seconds) => (
          <label
            key={seconds}
            className={cn(
              "flex min-h-touch cursor-pointer items-center justify-center rounded-xl border px-2 text-sm font-semibold transition-colors duration-200",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-primary",
              seconds === value
                ? "border-brand-primary bg-brand-tertiary text-brand-secondary"
                : "border-border-primary bg-background-tertiary text-foreground-secondary hover:bg-background-hover",
            )}
          >
            <input
              type="radio"
              name={name}
              value={seconds}
              checked={seconds === value}
              onChange={() => onChange(seconds)}
              className="sr-only"
            />
            {formatTurnTime(seconds)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
