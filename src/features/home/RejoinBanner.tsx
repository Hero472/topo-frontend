import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../app/api";
import { paths } from "../../app/paths";
import { ApiError, loadSession } from "../../net";
import { t, useLanguage } from "../../shared/i18n";
import { buttonClasses } from "../../shared/ui";
import { forgetRoom, lastRoom } from "./lastRoom";

/** "You still have a seat at a table": shown when the last room still holds our seat. */
export function RejoinBanner() {
  useLanguage();
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    const room = lastRoom();
    const session = loadSession();
    if (!room || !session) return;
    let live = true;
    api.previewInvite(room, undefined, session.token).then(
      (preview) => {
        if (preview.join === "returning") {
          if (live) setCode(room);
        } else {
          forgetRoom();
        }
      },
      (error: unknown) => {
        // Gone (404) or not ours any more: stop asking. Offline: try next visit.
        if (error instanceof ApiError && error.status > 0) forgetRoom();
      },
    );
    return () => {
      live = false;
    };
  }, []);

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
