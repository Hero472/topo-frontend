import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../../app/api";
import { keyFromHash, normalizeCode, paths } from "../../app/paths";
import { ApiError, withSession, type InvitePreview, type JoinStatus } from "../../net";
import { t, useLanguage, type TranslationKeys } from "../../shared/i18n";
import { cn } from "../../shared/lib/cn";
import { Badge, Button, buttonClasses, Card, ClockIcon, Page, Spinner } from "../../shared/ui";
import { useAccount } from "../account/account";
import { comingFrom } from "../account/cameFrom";
import { NameEditor } from "../player/NameEditor";
import { formatTurnTime } from "../player/turnTime";

type Loaded =
  | { state: "loading" }
  | { state: "ready"; preview: InvitePreview }
  | { state: "error"; message: TranslationKeys };

/** The main button for each way of joining; null when there is no way in. */
const joinAction: Record<JoinStatus, TranslationKeys | null> = {
  new: "invite.action.join",
  returning: "invite.action.return",
  knock: "invite.action.knock",
  spectator: "invite.action.watch",
  no_host: null,
  full: null,
};

const joinNote: Partial<Record<JoinStatus, TranslationKeys>> = {
  knock: "invite.note.knock",
  no_host: "invite.note.noHost",
  full: "invite.note.full",
  spectator: "invite.note.spectator",
};

/**
 * `/join/:code(#k=key)`: what an invite leads to, before sitting down.
 * Who is hosting, how the table plays, and whether you would sit, knock or watch.
 */
export default function InvitePage() {
  useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const account = useAccount();
  const code = normalizeCode(useParams<{ code: string }>().code ?? "");
  const [inviteKey] = useState(() => keyFromHash(location.hash));
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });

  const fetchPreview = useCallback(() => {
    withSession(api, (token) => api.previewInvite(code, inviteKey, token)).then(
      (preview) => setLoaded({ state: "ready", preview }),
      (error: unknown) => {
        const status = error instanceof ApiError ? error.status : 0;
        const message: TranslationKeys =
          status === 404 ? "invite.errors.notFound" : status === 429 ? "invite.errors.tooMany" : "invite.errors.network";
        setLoaded({ state: "error", message });
      },
    );
  }, [code, inviteKey]);

  useEffect(fetchPreview, [fetchPreview]);

  const retry = () => {
    setLoaded({ state: "loading" });
    fetchPreview();
  };

  if (loaded.state === "loading") {
    return (
      <Shell>
        <div className="flex justify-center py-10 text-3xl text-brand-primary">
          <Spinner />
        </div>
      </Shell>
    );
  }

  if (loaded.state === "error") {
    return (
      <Shell title={t("invite.errors.title")}>
        <p className="text-center leading-relaxed">{t(loaded.message)}</p>
        {loaded.message === "invite.errors.network" && (
          <Button variant="primary" fullWidth onClick={retry}>
            {t("invite.retry")}
          </Button>
        )}
        <Link to={paths.home} className={buttonClasses({ variant: "ghost", fullWidth: true })}>
          {t("table.backToMenu")}
        </Link>
      </Shell>
    );
  }

  const { preview } = loaded;
  const action = joinAction[preview.join];
  const note = joinNote[preview.join];
  const host = preview.host_name;
  const title = preview.settings.name || (host ? `${t("invite.tableOf")} ${host}` : t("invite.emptyTable"));

  return (
    <Shell title={title}>
      {host && (
        <div className="flex items-center justify-center gap-2 text-sm">
          <span className={cn("size-2.5 rounded-full", preview.host_online ? "bg-state-success" : "bg-foreground-tertiary")} aria-hidden="true" />
          <span>
            {host} · {preview.host_online ? t("invite.online") : t("invite.away")}
          </span>
        </div>
      )}

      <ul className="flex flex-wrap justify-center gap-2" aria-label={t("invite.settings")}>
        <Chip>
          <ClockIcon aria-hidden="true" /> {formatTurnTime(preview.settings.turn_seconds)}
        </Chip>
        <Chip>{preview.settings.visibility === "public" ? t("invite.public") : t("invite.private")}</Chip>
        <Chip>{preview.settings.chat ? t("invite.chatOn") : t("invite.chatOff")}</Chip>
        {preview.settings.allow_spectators && <Chip>{t("invite.spectators")}</Chip>}
      </ul>

      <div className="rounded-xl bg-background-tertiary p-3">
        <NameEditor />
        {account.status === "guest" && (
          <Link
            to={paths.login}
            state={comingFrom(location)}
            className="mt-1 inline-flex min-h-touch items-center text-sm font-semibold text-brand-secondary hover:underline focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            {t("account.haveAccount")}
          </Link>
        )}
      </div>

      {note && <p className="text-center text-sm leading-relaxed text-foreground-tertiary">{t(note)}</p>}

      {action && (
        <Button variant="primary" size="lg" fullWidth onClick={() => navigate(paths.table(code, inviteKey), { replace: true })}>
          {t(action)}
        </Button>
      )}
      <Link to={paths.home} className={buttonClasses({ variant: "ghost", fullWidth: true })}>
        {t("invite.notNow")}
      </Link>
    </Shell>
  );
}

function Chip({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <li>
      <Badge tone="neutral" className="inline-flex items-center gap-1 px-2.5 py-1 text-sm normal-case">
        {children}
      </Badge>
    </li>
  );
}

function Shell({ title, children }: Readonly<{ title?: string; children: ReactNode }>) {
  return (
    <Page>
      <Card padding="lg" className="gap-5">
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="text-sm font-semibold tracking-wide text-brand-secondary uppercase">{t("invite.eyebrow")}</span>
          {title && <h1 className="font-display text-3xl leading-tight text-foreground-primary">{title}</h1>}
        </div>
        {children}
      </Card>
    </Page>
  );
}
