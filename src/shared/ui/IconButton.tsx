import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { focusRing } from "./styles";

export interface IconButtonProps extends Omit<ComponentProps<"button">, "children"> {
  /** Required: an icon has no text for screen readers. */
  "aria-label": string;
  icon: ReactNode;
}

/** A square 44px button holding only an icon. */
export function IconButton({ icon, className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex size-touch shrink-0 items-center justify-center rounded-md text-xl",
        "text-foreground-tertiary transition-colors duration-200 ease-standard",
        "hover:bg-background-tertiary hover:text-foreground-primary",
        "disabled:cursor-not-allowed disabled:opacity-50",
        focusRing,
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  );
}
