import { useLayoutEffect, useRef, useState, type SyntheticEvent } from "react";
import type { DaysPlayed as Days } from "../../../net";
import { t, useLanguage, type Language } from "../../../shared/i18n";
import { cn } from "../../../shared/lib/cn";
import { focusRing } from "../../../shared/ui/styles";
import { calendarWeeks, level, startsMonth } from "./calendar";
import { Figure, Section } from "./MyStats";

const colours = ["bg-background-tertiary", "bg-brand-primary/30", "bg-brand-primary/55", "bg-brand-primary/80", "bg-brand-secondary"];

/** Days are only dates, without a time zone. */
const format = (language: Language, day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(language, { ...options, timeZone: "UTC" }).format(Date.parse(day));

/** Days in a row, and every day of the last year with how much you played. */
export function DaysPlayed({ days }: Readonly<{ days: Days }>) {
  useLanguage();
  return (
    <Section title={t("account.stats.daysTitle")}>
      <dl className="grid grid-cols-3 gap-2">
        <Figure label={t("account.stats.daysInARow")} value={days.streak.current} />
        <Figure label={t("account.stats.best")} value={days.streak.best} />
        <Figure label={t("account.stats.daysTotal")} value={days.total} />
      </dl>
      <Calendar days={days} />
    </Section>
  );
}

function Calendar({ days }: Readonly<{ days: Days }>) {
  const language = useLanguage();
  const scroller = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(days.today);
  const weeks = calendarWeeks(days.today, days.calendar);
  const games = days.calendar.find(({ day }) => day === selected)?.games ?? 0;

  // It doesn't fit on most screens: today is at the end.
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, []);

  const select = (event: SyntheticEvent) => {
    const day = (event.target as HTMLElement).dataset.day;
    if (day) setSelected(day);
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Scrolls with the arrow keys too. Screen readers get the numbers above instead of 371 squares. */}
      <div
        ref={scroller}
        tabIndex={0}
        role="img"
        aria-label={`${t("account.stats.calendar")}: ${days.calendar.length}`}
        className={cn("overflow-x-auto rounded-md pb-2", focusRing)}
      >
        <div className="flex w-max gap-[3px]" onPointerOver={select} onClick={select}>
          {weeks.map((week, n) => (
            <div key={week[0].day} className="flex w-3 flex-col gap-[3px]">
              <span className="h-4 text-[0.625rem] whitespace-nowrap text-foreground-tertiary">
                {startsMonth(weeks, n) && format(language, week[0].day, { month: "short" })}
              </span>
              {week.map(({ day, games }) => (
                <span
                  key={day}
                  data-day={day}
                  className={cn("size-3 rounded-[3px]", colours[level(games)], day === selected && "outline-2 outline-foreground-primary -outline-offset-1")}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-foreground-tertiary">
        <span>
          {format(language, selected, { dateStyle: "long" })} · {t("account.stats.games")}: {games}
        </span>
        <span className="flex items-center gap-[3px]" aria-hidden="true">
          <span className="mr-1">{t("account.stats.less")}</span>
          {colours.map((colour) => (
            <span key={colour} className={cn("size-3 rounded-[3px]", colour)} />
          ))}
          <span className="ml-1">{t("account.stats.moreGames")}</span>
        </span>
      </div>
    </div>
  );
}
