import { Link } from "react-router-dom";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { BookIcon } from "../../shared/ui";
import { JoinCodeForm } from "./JoinCodeForm";
import { OpenTables } from "./OpenTables";
import { PlayPanel } from "./PlayPanel";
import { RejoinBanner } from "./RejoinBanner";
import { useLobby } from "./useLobby";

/** The main menu: start or join a game. One column on phones, two on desktop. */
export default function HomePage() {
  useLanguage();
  usePageTitle();
  const { tables, health, refreshing, refresh } = useLobby();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <h1 className="sr-only">{t("home.title")}</h1>
      <RejoinBanner />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-4">
          <PlayPanel rooms={tables.state === "ready" ? tables.rooms : null} />
          <JoinCodeForm />
          <Link
            to={paths.learn}
            className="flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold text-brand-secondary hover:underline focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            <BookIcon aria-hidden="true" />
            {t("home.learn")}
          </Link>
        </div>
        <OpenTables tables={tables} health={health} refreshing={refreshing} onRefresh={refresh} />
      </div>
    </div>
  );
}
