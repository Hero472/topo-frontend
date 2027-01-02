import { useCallback, useState } from "react";
import { profile } from "../../../app/api";
import type { Rival, RivalOrder } from "../../../net";
import { t, useLanguage, type TranslationKeys } from "../../../shared/i18n";
import { Badge, Button, Spinner, type Tone } from "../../../shared/ui";
import { lead, winRate, type Lead } from "./format";
import { LoadFailed, Section } from "./MyStats";
import { useLoad } from "./useLoad";

const orders: [RivalOrder, TranslationKeys][] = [
  ["games", "account.stats.mostPlayed"],
  ["win_rate", "account.stats.winRate"],
];

const leads: Record<Lead, [Tone, TranslationKeys]> = {
  ahead: ["success", "account.stats.ahead"],
  behind: ["error", "account.stats.behind"],
  even: ["neutral", "account.stats.even"],
};

/** Your record against each player with an account. */
export function Rivals() {
  useLanguage();
  const [order, setOrder] = useState<RivalOrder>("games");
  const [pages, setPages] = useState(1);

  const sortBy = (next: RivalOrder) => {
    setOrder(next);
    setPages(1);
  };

  return (
    <Section title={t("account.stats.rivals")}>
      <div className="flex gap-2" role="group" aria-label={t("account.stats.sortBy")}>
        {orders.map(([value, label]) => (
          <Button key={value} size="sm" variant={value === order ? "secondary" : "ghost"} aria-pressed={value === order} onClick={() => sortBy(value)}>
            {t(label)}
          </Button>
        ))}
      </div>
      <ul className="flex flex-col divide-y divide-border-primary">
        {Array.from({ length: pages }, (_, page) => (
          <RivalRows key={`${order} ${page}`} order={order} page={page} onMore={page === pages - 1 ? () => setPages(pages + 1) : undefined} />
        ))}
      </ul>
    </Section>
  );
}

interface RivalRowsProps {
  order: RivalOrder;
  page: number;
  /** Shows the next page. Left out once it is there. */
  onMore?: () => void;
}

function RivalRows({ order, page, onMore }: Readonly<RivalRowsProps>) {
  const [loaded, retry] = useLoad(useCallback(() => profile.rivals(order, page), [order, page]));

  if (loaded.status === "loading") {
    return (
      <li className="flex justify-center py-4 text-xl text-brand-primary">
        <Spinner />
      </li>
    );
  }
  if (loaded.status === "failed") {
    return (
      <li className="flex flex-col gap-3 py-3">
        <LoadFailed onRetry={retry} />
      </li>
    );
  }
  const { rivals, more } = loaded.data;
  return (
    <>
      {rivals.map((rival) => (
        <RivalRow key={rival.player_id} rival={rival} />
      ))}
      {page === 0 && rivals.length === 0 && <li className="text-sm leading-relaxed text-foreground-tertiary">{t("account.stats.noRivals")}</li>}
      {more && onMore && (
        <li className="pt-3">
          <Button size="sm" fullWidth onClick={onMore}>
            {t("account.stats.more")}
          </Button>
        </li>
      )}
    </>
  );
}

function RivalRow({ rival: { name, results } }: Readonly<{ rival: Rival }>) {
  const [tone, label] = leads[lead(results)];
  return (
    <li className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-foreground-primary">{name ?? t("account.stats.noName")}</p>
        <p className="text-xs text-foreground-tertiary">
          {t("account.stats.games")}: {results.games} · {t("account.stats.winRate")}: {winRate(results)}
          {results.draws > 0 && ` · ${t("account.stats.draws")}: ${results.draws}`}
        </p>
      </div>
      <span className="text-lg font-semibold text-foreground-primary tabular-nums">
        {results.wins}–{results.losses}
      </span>
      <Badge tone={tone}>{t(label)}</Badge>
    </li>
  );
}
