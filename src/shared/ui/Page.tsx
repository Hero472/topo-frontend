import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

type PageWidth = "sm" | "md" | "lg";

const widths: Record<PageWidth, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-3xl",
};

export interface PageProps extends ComponentProps<"div"> {
  /** sm for forms, md for the lobby, lg for reading. */
  width?: PageWidth;
  /** Centre the content vertically in the space under the header. */
  center?: boolean;
}

/** The column every menu page sits in. It fills the space the layout leaves under the header. */
export function Page({ width = "sm", center = true, className, ...rest }: PageProps) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-1 flex-col gap-4",
        center && "justify-center",
        widths[width],
        className,
      )}
      {...rest}
    />
  );
}
