import { t } from "../../shared/i18n";
import { cn } from "../../shared/lib/cn";
import type { Rule } from "./rules";

/** A rule in writing, one point at a time, with the one most often missed in bold. */
export function RuleLines({ rule, className }: Readonly<{ rule: Rule; className?: string }>) {
  return (
    <ul className={cn("flex list-disc flex-col gap-2 pl-5 leading-relaxed text-foreground-secondary marker:text-brand-primary", className)}>
      {rule.lines.map((line) => (
        <li key={line} className={cn(line === rule.key && "font-semibold text-foreground-primary")}>
          {t(line)}
        </li>
      ))}
    </ul>
  );
}
