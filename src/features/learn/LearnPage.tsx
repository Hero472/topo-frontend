import { useState } from "react";
import { Link } from "react-router-dom";
import { paths } from "../../app/paths";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { t, useLanguage } from "../../shared/i18n";
import { cn } from "../../shared/lib/cn";
import { Alert, Badge, BookIcon, buttonClasses, ChevronDownIcon, PlayIcon, StarIcon } from "../../shared/ui";
import { CardRow } from "./CardRow";
import { fill } from "./fill";
import { LESSONS, nextLesson, type Lesson } from "./lessons";
import { PlayRexButton } from "./PlayRexButton";
import { loadFinished } from "./progress";
import { Rex } from "./Rex";
import { RULES } from "./rules";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

/** `/learn`: the lessons, as a path to walk with Rex. The rules in writing wait, closed, at the end. */
export default function LearnPage() {
  useLanguage();
  usePageTitle(t("nav.learn"));
  const [finished] = useState(loadFinished);
  const stars = LESSONS.filter((lesson) => finished.has(lesson.id)).length;
  const all = stars === LESSONS.length;
  const next = all ? null : nextLesson(finished);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <Hero stars={stars} next={next} />
      <ol className="grid gap-3 sm:grid-cols-3 sm:gap-5">
        {LESSONS.map((lesson, i) => (
          <LessonCard key={lesson.id} lesson={lesson} number={i + 1} done={finished.has(lesson.id)} next={lesson === next} />
        ))}
      </ol>
      <Rules />
    </div>
  );
}

/** Rex, how far you are, and the one thing to do now. */
function Hero({ stars, next }: Readonly<{ stars: number; next: Lesson | null }>) {
  const [failed, setFailed] = useState(false);
  const state = next === null ? "all" : stars > 0 ? "some" : "none";

  return (
    <header className="flex flex-col items-center gap-4 rounded-2xl border border-brand-primary/50 bg-background-secondary p-5 text-center sm:flex-row sm:gap-6 sm:p-7 sm:text-left">
      <Rex className="size-24 shrink-0 sm:size-32" />
      <div className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:items-start">
        <h1 className="font-display text-3xl leading-tight text-foreground-primary sm:text-4xl">{t(`learn.hero.${state}.title`)}</h1>
        <p className="leading-relaxed text-foreground-secondary">{t(`learn.hero.${state}.text`)}</p>
        <div role="img" aria-label={fill(t("learn.stars"), { stars, of: LESSONS.length })} className="flex gap-1 text-xl">
          {LESSONS.map((lesson, i) => (
            <StarIcon key={lesson.id} earned={i < stars} className={i < stars ? "text-brand-primary" : "text-border-secondary"} />
          ))}
        </div>
        <div className="mt-2 w-full sm:w-auto">
          {next ? (
            <Link to={paths.lesson(next.id)} className={buttonClasses({ variant: "primary", size: "lg", className: "w-full sm:w-auto sm:px-10" })}>
              <PlayIcon />
              {state === "none" ? t("learn.start") : fill(t("learn.continue"), { lesson: t(next.title) })}
            </Link>
          ) : (
            <PlayRexButton size="lg" className="w-full sm:w-auto sm:px-10" onFailed={() => setFailed(true)} />
          )}
        </div>
        {failed && <Alert tone="error">{t("learn.playFailed")}</Alert>}
      </div>
    </header>
  );
}

interface LessonCardProps {
  lesson: Lesson;
  number: number;
  done: boolean;
  /** The one to play now. */
  next: boolean;
}

/** A stop on the path, joined to the next one: brass once you have been there. */
function LessonCard({ lesson, number, done, next }: Readonly<LessonCardProps>) {
  return (
    <li
      className={cn(
        "relative after:absolute last:after:hidden",
        // Down to the next one on phones, across on wider screens (three to a row).
        "after:top-full after:left-14 after:h-3 after:w-0.5",
        "sm:after:top-1/2 sm:after:left-full sm:after:h-0.5 sm:after:w-5 sm:nth-[3n]:after:hidden",
        done ? "after:bg-brand-primary" : "after:bg-border-secondary",
      )}
    >
      <Link
        to={paths.lesson(lesson.id)}
        className={cn(
          "group flex h-full items-center gap-4 rounded-2xl border bg-background-secondary p-3 transition-colors hover:bg-background-hover sm:flex-col sm:gap-3 sm:p-4 sm:text-center",
          next ? "border-brand-primary shadow-[0_0_18px_rgb(217_180_95/0.3)]" : "border-border-primary",
          focus,
        )}
      >
        <CardRow cards={lesson.picture} width={40} className="w-22 shrink-0 py-1 sm:hidden" />
        <CardRow cards={lesson.picture} width={60} className="hidden pt-1 pb-2 sm:flex" />
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1 sm:items-center">
          <span className="font-display text-xl leading-tight text-foreground-primary">
            {number}. {t(lesson.title)}
          </span>
          {next && <Badge tone="warning">{t("learn.upNext")}</Badge>}
        </span>
        <span
          role="img"
          aria-label={t(done ? "learn.star" : "learn.noStar")}
          className={cn("shrink-0 text-2xl sm:absolute sm:top-3 sm:right-3", done ? "text-brand-primary" : "text-border-secondary")}
        >
          <StarIcon earned={done} />
        </span>
      </Link>
    </li>
  );
}

/** For looking something up later: every rule in full, in the order to learn them. */
function Rules() {
  return (
    <details className="group">
      <summary
        className={cn(
          "mx-auto flex w-fit cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-foreground-tertiary hover:text-foreground-primary [&::-webkit-details-marker]:hidden",
          focus,
        )}
      >
        <BookIcon />
        {t("learn.rules.title")}
        <ChevronDownIcon className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <ol className="mt-2 grid gap-3 sm:grid-cols-2">
        {RULES.map((rule) => (
          <li key={rule.id} className="flex flex-col gap-3 rounded-2xl border border-border-primary bg-background-secondary p-4">
            <div className="flex items-center gap-4">
              <CardRow cards={rule.picture} width={36} className="w-25 shrink-0 py-1" />
              <h2 className="min-w-0 font-display text-xl leading-tight text-foreground-primary">{t(rule.title)}</h2>
            </div>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-foreground-secondary marker:text-brand-primary">
              {rule.lines.map((line) => (
                <li key={line} className={cn(line === rule.key && "font-semibold text-foreground-primary")}>
                  {t(line)}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </details>
  );
}
