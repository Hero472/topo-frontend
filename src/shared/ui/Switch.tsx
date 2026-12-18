import { useId, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { focusRing } from "./styles";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Visible label. Without one, pass `aria-label`. */
  label?: ReactNode;
  "aria-label"?: string;
  disabled?: boolean;
  className?: string;
}

/** An on/off toggle. Its tap area is 44px even though the track is smaller. */
export function Switch({ checked, onCheckedChange, label, disabled, className, ...aria }: Readonly<SwitchProps>) {
  const id = useId();

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={aria["aria-label"]}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5",
          "transition-colors duration-200 ease-standard",
          "after:absolute after:-inset-2.5 after:content-['']",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-brand-primary" : "bg-border-secondary",
          focusRing,
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-standard motion-reduce:transition-none",
            checked && "translate-x-5",
          )}
        />
      </button>
      {label && (
        <label htmlFor={id} className="cursor-pointer select-none text-sm font-medium text-foreground-secondary">
          {label}
        </label>
      )}
    </div>
  );
}
