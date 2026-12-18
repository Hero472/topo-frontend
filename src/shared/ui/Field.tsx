import type { ReactNode } from "react";
import { cn } from "../lib/cn";

interface FieldProps {
  id: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Label, control, and hint or error text, stacked. Used by Input and Select. */
export function Field({ id, label, hint, error, className, children }: Readonly<FieldProps>) {
  const message = error || hint;
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-foreground-tertiary">
          {label}
        </label>
      )}
      {children}
      {message && (
        <p
          id={`${id}-message`}
          className={cn("text-sm", error ? "font-medium text-state-error" : "text-foreground-tertiary")}
          role={error ? "alert" : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}
