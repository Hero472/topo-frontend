import { Link } from "react-router-dom";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { buttonClasses } from "../../shared/ui";
import { useHeldSeat } from "./useHeldSeat";

/** "You still have a seat at a table": shown when the last room still holds our seat. */
export function RejoinBanner() {
  useLanguage();
  const code = useHeldSeat();

  if (!code) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-brand-primary/60 bg-brand-tertiary px-4 py-3">
      <span className="flex-1 font-semibold text-foreground-primary">{t("home.rejoin.text")}</span>
      <Link to={paths.table(code)} className={buttonClasses({ variant: "primary", size: "sm" })}>
        {t("home.rejoin.button")}
      </Link>
    </div>
  );
}
