import type { ComponentProps, ReactNode } from "react";
import { buttonClasses, type ButtonStyleOptions } from "./buttonStyles";
import { Spinner } from "./Spinner";

export interface ButtonProps extends ComponentProps<"button">, ButtonStyleOptions {
  /** Shows a spinner and blocks clicks. */
  loading?: boolean;
  /** An icon before the label. */
  icon?: ReactNode;
}

export function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  icon,
  type = "button",
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}
