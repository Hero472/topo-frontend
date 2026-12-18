import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { toneClasses, type Tone } from "./styles";


export interface BadgeProps extends ComponentProps<"span"> {
  tone?: Tone;
}

/** A small pill for a status or tag. */
export function Badge({ tone = "neutral", className, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold tracking-wide whitespace-nowrap uppercase",
        toneClasses[tone],
        className,
      )}
      {...rest}
    />
  );
}
