import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";

type Padding = "none" | "md" | "lg";

export interface CardProps extends ComponentProps<"div"> {
  padding?: Padding;
}

const paddings: Record<Padding, string> = {
  none: "",
  md: "p-4 sm:p-6",
  lg: "p-5 sm:p-8",
};

/** A raised surface for grouping content. */
export function Card({ padding = "md", className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border border-border-primary bg-background-secondary shadow-md",
        paddings[padding],
        className,
      )}
      {...rest}
    />
  );
}

export interface CardHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
}

/** A centred icon, title and subtitle for the top of a card. */
export function CardHeader({ icon, title, subtitle, className, ...rest }: CardHeaderProps) {
  return (
    <div className={cn("mb-6 flex flex-col items-center gap-2 text-center", className)} {...rest}>
      {icon && <div className="mb-1 text-5xl text-brand-primary">{icon}</div>}
      <h1 className="text-2xl font-bold tracking-tight text-foreground-primary">{title}</h1>
      {subtitle && <p className="text-sm leading-relaxed text-foreground-tertiary">{subtitle}</p>}
    </div>
  );
}

/** A row under a divider at the bottom of a card. */
export function CardFooter({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mt-6 flex items-center gap-2 border-t border-border-primary pt-4", className)}
      {...rest}
    />
  );
}
