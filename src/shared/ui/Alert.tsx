import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { toneClasses, type Tone } from "./styles";
import { IconButton } from "./IconButton";
import { CloseIcon } from "./icons";

export interface AlertProps {
  tone?: Tone;
  children: ReactNode;
  /** Shows a close button. */
  onDismiss?: () => void;
  className?: string;
}

/** An inline message, announced to screen readers when it appears. */
export function Alert({ tone = "neutral", children, onDismiss, className }: Readonly<AlertProps>) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex items-center gap-2 rounded-md pl-4 text-sm", onDismiss ? "py-1 pr-1" : "py-3 pr-4", toneClasses[tone], className)}
    >
      <div className="flex-1">{children}</div>
      {onDismiss && <IconButton aria-label="Dismiss" icon={<CloseIcon />} onClick={onDismiss} className="text-current" />}
    </div>
  );
}
