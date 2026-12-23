import { Link } from "react-router-dom";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { Badge, Button, buttonClasses, Card, ClockIcon, Spinner } from "../../shared/ui";
import { formatTurnTime } from "../player/turnTime";
import type { Lobby } from "./useLobby";

interface Props extends Pick<Lobby, "tables" | "health" | "refreshing"> {
  onRefresh: () => void;
}

/** Public tables with one player waiting. Tap one to sit down. */
export function OpenTables({ tables, health, refreshing, onRefresh }: Readonly<Props>) {
  useLanguage();

  return (
    <Card className="gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl text-foreground-primary">{t("home.tables.title")}</h2>
        <Button variant="ghost" size="sm" loading={refreshing} onClick={onRefresh}>
          {t("home.tables.refresh")}
        </Button>
      </div>

      {health && (
        <p className="-mt-2 text-sm text-foreground-tertiary">
          {t("home.tables.active")} {health.rooms} · {t("home.tables.connected")} {health.connections}
        </p>
      )}

      {tables.state === "loading" && (
        <div className="flex justify-center py-8 text-brand-primary">
          <Spinner />
        </div>
      )}

      {tables.state === "error" && <p className="py-6 text-center text-sm text-foreground-tertiary">{t("home.tables.error")}</p>}

      {tables.state === "ready" && tables.rooms.length === 0 && (
        <p className="py-6 text-center text-sm leading-relaxed text-foreground-tertiary">{t("home.tables.empty")}</p>
      )}

      {tables.state === "ready" && tables.rooms.length > 0 && (
        <ul className="flex flex-col divide-y divide-border-primary">
          {tables.rooms.map((room) => (
            <li key={room.invite_code} className="flex items-center gap-3 py-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-tertiary font-bold text-foreground-primary" aria-hidden="true">
                {room.host_name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-foreground-primary">{room.settings.name || room.host_name}</span>
                <span className="flex items-center gap-1 text-sm text-foreground-tertiary">
                  <ClockIcon aria-hidden="true" />
                  {formatTurnTime(room.settings.turn_seconds)}
                  {room.settings.name && <span className="truncate">· {room.host_name}</span>}
                </span>
                {/* Only what differs from a usual table, so most rows stay short. */}
                {(room.settings.allow_spectators || !room.settings.chat) && (
                  <span className="mt-1 flex flex-wrap gap-1">
                    {room.settings.allow_spectators && <Badge>{t("invite.spectators")}</Badge>}
                    {!room.settings.chat && <Badge>{t("invite.chatOff")}</Badge>}
                  </span>
                )}
              </span>
              <Link to={paths.table(room.invite_code)} className={buttonClasses({ variant: "secondary", size: "sm" })}>
                {t("home.tables.sit")}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
