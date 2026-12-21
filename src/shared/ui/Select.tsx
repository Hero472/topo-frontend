import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Field } from "./Field";
import { ChevronDownIcon } from "./icons";
import { fieldBase } from "./styles";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<ComponentProps<"select">, "onChange" | "value"> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  /** An icon drawn inside the field, before the value. */
  icon?: ReactNode;
  className?: string;
  selectClassName?: string;
}

/**
 * A native <select>, styled. Phones show their own picker, and the open list
 * follows the light or dark theme through `color-scheme`.
 */
export function Select({
  label,
  hint,
  error,
  value,
  onValueChange,
  options,
  icon,
  id,
  className,
  selectClassName,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <Field id={selectId} label={label} hint={hint} error={error} className={className}>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-foreground-tertiary">
            {icon}
          </span>
        )}
        <select
          id={selectId}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${selectId}-message` : undefined}
          className={cn(fieldBase, "cursor-pointer appearance-none pr-10", icon && "pl-10", selectClassName)}
          {...rest}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-foreground-tertiary">
          <ChevronDownIcon />
        </span>
      </div>
    </Field>
  );
}
