import { cn } from "../lib/cn";
import { focusRing } from "./styles";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base = [
  "relative inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 shrink-0",
  "rounded-xl border text-center font-semibold leading-tight select-none",
  "transition-[background-color,border-color,color,box-shadow] duration-200 ease-standard",
  "disabled:cursor-not-allowed disabled:opacity-50",
  focusRing,
].join(" ");

const variants: Record<ButtonVariant, string> = {
  // Brass, with a darker bottom edge so it reads as a physical button.
  primary:
    "border-transparent bg-brand-primary text-foreground-inverse font-bold shadow-[inset_0_-3px_0_var(--color-brand-shade)] enabled:hover:bg-brand-secondary enabled:active:shadow-none enabled:active:translate-y-px",
  // A brass outline: the second choice next to a primary.
  secondary:
    "border-brand-primary bg-transparent text-brand-secondary enabled:hover:bg-brand-tertiary",
  // Quiet felt: everything else.
  ghost:
    "border-transparent bg-background-tertiary text-foreground-secondary enabled:hover:bg-background-hover enabled:hover:text-foreground-primary",
  danger:
    "border-state-error/60 bg-transparent text-state-error enabled:hover:bg-state-error-bg",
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
  variant = "ghost",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], fullWidth && "w-full", className);
}
