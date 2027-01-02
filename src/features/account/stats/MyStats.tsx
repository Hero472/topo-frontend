import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { profile } from "../../../app/api";
import { paths } from "../../../app/paths";
import type { ProfileStats } from "../../../net";
import { t, useLanguage } from "../../../shared/i18n";
import { Alert, Button, buttonClasses, Spinner } from "../../../shared/ui";
import { DaysPlayed } from "./DaysPlayed";
import { playTime, winRate } from "./format";
import { Rivals } from "./Rivals";
import { useLoad } from "./useLoad";

const loadStats = () => profile.stats(Intl.DateTimeFormat().resolvedOptions().timeZone);

/** Your results, time, days and rivals, counted by the server from every finished game. */
export function MyStats() {
  useLanguage();
  const [stats, retry] = useLoad(loadStats);

  return (
    <div className="flex flex-col gap-6">
      {stats.status === "loading" && (
        <div className="flex justify-center py-8 text-3xl text-brand-primary">
          <Spinner />
        </div>
      )}
      {stats.status === "failed" && <LoadFailed onRetry={retry} />}
      {stats.status === "ready" && (stats.data.days.total === 0 ? <NoGames stats={stats.data} /> : <Stats stats={stats.data} />)}
    </div>
  );
}

export function LoadFailed({ onRetry }: Readonly<{ onRetry: () => void }>) {
  return (
    <>
      <Alert tone="error">{t("account.stats.failed")}</Alert>
      <Button fullWidth onClick={onRetry}>
        {t("account.retry")}
      </Button>
    </>
  );
}

function NoGames({ stats }: Readonly<{ stats: ProfileStats }>) {
  return (
    <>
      <div className="flex flex-col gap-2 text-center">
        <h2 className="font-display text-2xl">{t("account.stats.emptyTitle")}</h2>
        <p className="text-sm leading-relaxed text-foreground-tertiary">{t("account.stats.emptyText")}</p>
      </div>
      <Link to={paths.home} className={buttonClasses({ variant: "primary", fullWidth: true })}>
        {t("account.stats.play")}
      </Link>
      <MemberSince at={stats.member_since} />
    </>
  );
}

function Stats({ stats }: Readonly<{ stats: ProfileStats }>) {
  const { results, win_streak: streak } = stats;
  return (
    <>
      <Section title={t("account.stats.results")} hint={t("account.stats.botsHint")}>
        <dl className="grid grid-cols-3 gap-2">
          <Figure label={t("account.stats.games")} value={results.games} />
          <Figure label={t("account.stats.winRate")} value={winRate(results)} />
          <Figure label={t("account.stats.draws")} value={results.draws} />
          <Figure label={t("account.stats.wins")} value={results.wins} />
          <Figure label={t("account.stats.losses")} value={results.losses} />
          <Figure label={t("account.stats.time")} value={playTime(stats.time_played_ms)} small />
        </dl>
      </Section>
      <Section title={t("account.stats.winStreak")}>
        <dl className="grid grid-cols-2 gap-2">
          <Figure label={t("account.stats.current")} value={streak.current} />
          <Figure label={t("account.stats.best")} value={streak.best} />
        </dl>
      </Section>
      <DaysPlayed days={stats.days} />
      <Rivals />
      <MemberSince at={stats.member_since} />
    </>
  );
}

export function Section({ title, hint, children }: Readonly<{ title: string; hint?: string; children: ReactNode }>) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-2xl">{title}</h2>
      {children}
      {hint && <p className="text-xs leading-relaxed text-foreground-tertiary">{hint}</p>}
    </section>
  );
}

/** One number with what it counts under it. `small` for a value of several words. */
export function Figure({ label, value, small = false }: Readonly<{ label: string; value: string | number; small?: boolean }>) {
  return (
    <div className="flex flex-col-reverse justify-between gap-1 rounded-xl bg-background-tertiary px-2 py-3 text-center">
      <dt className="text-xs text-foreground-tertiary">{label}</dt>
      <dd className={small ? "my-auto text-sm font-semibold text-foreground-primary" : "text-2xl font-semibold text-foreground-primary tabular-nums"}>
        {value}
      </dd>
    </div>
  );
}

function MemberSince({ at }: Readonly<{ at: number }>) {
  const date = new Intl.DateTimeFormat(useLanguage(), { dateStyle: "long" }).format(at);
  return (
    <p className="text-center text-sm text-foreground-tertiary">
      {t("account.stats.memberSince")} {date}
    </p>
  );
}
