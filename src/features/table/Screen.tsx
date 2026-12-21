import type { ReactNode } from "react";
import { cn } from "../../shared/lib/cn";
import { Card, Page, Spinner } from "../../shared/ui";

interface Props {
  title: ReactNode;
  subtitle?: ReactNode;
  /** A large icon over the title. */
  icon?: ReactNode;
  busy?: boolean;
  /** It comes in softly. */
  soft?: boolean;
  children: ReactNode;
}

/** A centred card with a title: every moment at the table without cards on it. */
export function Screen({ title, subtitle, icon, busy = false, soft = false, children }: Readonly<Props>) {
  return (
    <Page>
      <Card padding="lg" className={cn("gap-5", soft && "motion-safe:animate-dialog-in")}>
        <div className="flex flex-col items-center gap-2 text-center">
          {busy && (
            <span className="mb-2 text-3xl text-brand-primary">
              <Spinner />
            </span>
          )}
          {icon && <span className="mb-1 text-5xl text-brand-primary">{icon}</span>}
          <h1 className="font-display text-3xl leading-tight text-foreground-primary">{title}</h1>
          {subtitle && <p className="text-sm text-foreground-tertiary">{subtitle}</p>}
        </div>
        {children}
      </Card>
    </Page>
  );
}
