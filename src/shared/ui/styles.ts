/** Class strings shared by several kit components. */

/** Visible keyboard focus, hidden for mouse and touch. */
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

/** The look of every text field and select. */
export const fieldBase = [
  "w-full h-touch rounded-md border border-border-primary bg-background-secondary px-3",
  "text-base text-foreground-primary placeholder:text-foreground-quaternary",
  "transition-colors duration-200 ease-standard",
  "hover:border-border-secondary",
  "focus-visible:outline-none focus-visible:border-brand-primary focus-visible:ring-2 focus-visible:ring-brand-primary/25",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-state-error aria-invalid:focus-visible:ring-state-error/25",
].join(" ");

export type Tone = "neutral" | "success" | "warning" | "error";

/** Background and text colours for each status tone (Badge, Alert). */
export const toneClasses: Record<Tone, string> = {
  neutral: "bg-background-tertiary text-foreground-tertiary",
  success: "bg-state-success-bg text-state-success",
  warning: "bg-state-warning-bg text-state-warning",
  error: "bg-state-error-bg text-state-error",
};
