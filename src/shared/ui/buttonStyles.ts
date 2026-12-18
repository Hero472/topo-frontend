import { cn } from "../lib/cn";
import { focusRing } from "./styles";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base = [
  "relative inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 shrink-0",
  "rounded-md border text-center font-semibold leading-tight select-none",
  "transition-[background-color,border-color,color,box-shadow] duration-200 ease-standard",
  "disabled:cursor-not-allowed disabled:opacity-50",
  focusRing,
].join(" ");

const variants: Record<ButtonVariant, string> = {
  primary:
    "border-brand-primary bg-brand-primary text-foreground-inverse shadow-sm enabled:hover:border-brand-secondary enabled:hover:bg-brand-secondary",
  secondary:
    "border-border-primary bg-background-secondary text-foreground-primary enabled:hover:border-border-secondary enabled:hover:bg-background-tertiary",
  ghost:
    "border-transparent bg-transparent text-foreground-secondary enabled:hover:bg-background-tertiary enabled:hover:text-foreground-primary",
  danger: "border-state-error bg-state-error text-foreground-inverse shadow-sm enabled:hover:opacity-90",
};

// sm stays 36px with a mouse but grows to the 44px tap target on touch screens.
const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 pointer-coarse:min-h-touch px-3 py-1.5 text-sm",
  md: "min-h-touch px-5 py-2 text-base",
  lg: "min-h-13 px-6 py-3 text-base sm:text-lg",
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/** The button classes, also for links that should look like a button. */
export function buttonClasses({
  variant = "secondary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], fullWidth && "w-full", className);
}
