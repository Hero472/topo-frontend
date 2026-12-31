import { Link } from "react-router-dom";
import { paths } from "../../app/paths";
import { t } from "../../shared/i18n";
import { cn } from "../../shared/lib/cn";
import { BookIcon, Button, buttonClasses, CloseIcon, IconButton, RestartIcon, StarIcon } from "../../shared/ui";
import { fill } from "./fill";
import type { Lesson } from "./lessons";
import { PlayRexButton } from "./PlayRexButton";
import { Rex } from "./Rex";

interface Props {
  lesson: Lesson;
  /** Steps done; all of them once the lesson is finished. */
  at: number;
  text: string;
  /** What Rex says is a "no". */
  refusing: boolean;
  /** This step only asks to look: a button goes on. */
  onNext?: () => void;
  after: Lesson | null;
  onReadRule: () => void;
  onRestart: () => void;
  onExit: () => void;
  /** The table for a real game couldn't be opened. */
  onPlayFailed: () => void;
}

/**
 * Rex over the table: what to do now, how far along you are, and the way
 * out. Its height never changes, so the table under it doesn't move.
 */
export function CoachBar({ lesson, at, text, refusing, onNext, after, onReadRule, onRestart, onExit, onPlayFailed }: Readonly<Props>) {
  const steps = lesson.steps.length;
  const done = at >= steps;

  return (
    <section
      aria-label={t(lesson.title)}
      className="mx-auto mb-2 flex w-full max-w-5xl shrink-0 flex-col gap-1 flat:mb-1 flat:flex-row-reverse flat:items-center flat:gap-3"
    >
      <div className="flex items-center gap-2">
        <IconButton aria-label={t("learn.exit")} icon={<CloseIcon />} onClick={onExit} className="-ml-1 flat:order-last" />
        <h1 className="min-w-0 truncate font-display text-base text-foreground-primary sm:text-lg flat:hidden">{t(lesson.title)}</h1>
        <div className="ml-auto flex items-center gap-1 sm:gap-1.5 flat:ml-0" role="img" aria-label={fill(t("learn.step"), { step: Math.min(at + 1, steps), steps })}>
          {lesson.steps.map((step, i) => (
            <span
              key={step.say}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none",
                i === at ? "w-5 bg-brand-primary" : "w-1.5",
                i < at && "bg-brand-primary",
                i > at && "bg-border-secondary",
              )}
            />
          ))}
        </div>
        {/* On phones the title needs its room until the star is earned. */}
        <span
          role="img"
          aria-label={done ? t("learn.star") : undefined}
          aria-hidden={!done}
          className={cn("text-xl", done ? "animate-star text-brand-primary motion-reduce:animate-none" : "text-border-secondary max-sm:hidden")}
        >
          <StarIcon earned={done} />
        </span>
        <IconButton aria-label={t("learn.readRule")} icon={<BookIcon />} onClick={onReadRule} />
        <IconButton aria-label={t("learn.restart")} icon={<RestartIcon />} onClick={onRestart} />
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <Rex className="size-14 shrink-0 flat:size-11" />
        <div
          className={cn(
            "relative flex h-19 min-w-0 flex-1 items-center gap-3 rounded-2xl rounded-bl-sm border bg-background-secondary px-3.5 transition-colors flat:h-12 sm:h-16",
            refusing ? "border-state-warning" : "border-brand-primary/50",
          )}
        >
          <p aria-live="polite" className="min-w-0 flex-1 text-[15px] leading-snug font-medium text-foreground-primary flat:text-sm">
            {text}
          </p>
          {onNext && (
            <Button variant="primary" size="sm" onClick={onNext}>
              {t("learn.next")}
            </Button>
          )}
          {done && after && (
            <Link to={paths.lesson(after.id)} className={buttonClasses({ variant: "primary", size: "sm" })}>
              {t("learn.next")}
            </Link>
          )}
          {done && !after && <PlayRexButton size="sm" onFailed={onPlayFailed} />}
        </div>
      </div>
    </section>
  );
}
