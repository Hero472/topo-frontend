import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Field } from "./Field";
import { fieldBase } from "./styles";

export interface InputProps extends ComponentProps<"input"> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Classes for the outer wrapper; `inputClassName` styles the field itself. */
  className?: string;
  inputClassName?: string;
}

/** A labelled text field. Text is 16px so phones don't zoom in on focus. */
export function Input({ label, hint, error, className, inputClassName, id, ...rest }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field id={inputId} label={label} hint={hint} error={error} className={className}>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${inputId}-message` : undefined}
        className={cn(fieldBase, inputClassName)}
        {...rest}
      />
    </Field>
  );
}
