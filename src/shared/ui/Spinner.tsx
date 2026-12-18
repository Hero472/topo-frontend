import { cn } from "../lib/cn";

interface SpinnerProps {
  className?: string;
  /** Read by screen readers. Leave out when the spinner sits inside a labelled control. */
  label?: string;
}

/** A spinning ring at 1em; size it with text-* classes. */
export function Spinner({ className, label }: Readonly<SpinnerProps>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      className={cn("size-[1em] animate-spin motion-reduce:animate-none", className)}
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle cx="12" cy="12" r="10" opacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
    </svg>
  );
}
