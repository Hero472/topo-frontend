import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { paths } from "../../app/paths";
import type { User } from "../../net";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { t, useLanguage } from "../../shared/i18n";
import { Alert, Button, buttonClasses, Card, CardHeader, Page } from "../../shared/ui";
import { NameEditor } from "../player/NameEditor";
import { account, useAccount } from "./account";
import { AccountSettings } from "./AccountSettings";
import { AccountCard, AccountLoading, AccountUnavailable } from "./AccountPage";
import { needsToVerify } from "./accountRules";
import { comingFrom } from "./cameFrom";
import { afterGoogle, googleError, googleResult, type GoogleResult } from "./google";
import { GoogleButton } from "./GoogleButton";
import { PickUsername } from "./PickUsername";
import { SeatWarning } from "./SeatWarning";
import { MyStats } from "./stats/MyStats";
import { VerifyCode } from "./VerifyCode";
import { useSubmit } from "./useSubmit";

/** `/profile`: your account, or how to get one. Google comes back here too, with `#status=…`. */
export default function ProfilePage() {
  const state = useAccount();
  const navigate = useNavigate();
  const { hash, state: linkState } = useLocation();
  const [result, setResult] = useState(() => googleResult(hash));
  const [from] = useState(() => (result ? afterGoogle.get() : undefined));

  // Shown once: not again after a reload, nor from a bookmark.
  useEffect(() => {
    if (hash) navigate(paths.profile, { replace: true, state: linkState });
  }, [hash, linkState, navigate]);

  if (state.status === "loading") return <AccountLoading />;
  if (state.status === "unavailable") return <AccountUnavailable />;
  if (state.status === "guest") return <GuestProfile result={result} />;
  if (!state.user.username) return <PickUsername onDone={() => from && navigate(from, { replace: true })} />;
  if (result?.status === "logged_in" && from) return <Navigate to={from} replace />;
  return <Profile user={state.user} result={result} onLeave={() => setResult(null)} />;
}

function GuestProfile({ result }: Readonly<{ result: GoogleResult | null }>) {
  useLanguage();
  const from = comingFrom(useLocation());

  return (
    <AccountCard title={t("account.guestTitle")} subtitle={t("account.guestText")}>
      {result?.status === "error" && <Alert tone="error">{t(googleError(result.code))}</Alert>}
      <PlayName />
      <Link to={paths.register} state={from} className={buttonClasses({ variant: "primary", size: "lg", fullWidth: true })}>
        {t("account.register")}
      </Link>
      <Link to={paths.login} state={from} className={buttonClasses({ variant: "secondary", fullWidth: true })}>
        {t("account.login")}
      </Link>
      <GoogleButton />
    </AccountCard>
  );
}

function Profile({ user, result, onLeave }: Readonly<{ user: User; result: GoogleResult | null; onLeave: () => void }>) {
  useLanguage();
  usePageTitle(t("nav.profile"));
  const { busy, error, submit } = useSubmit();
  const leave = (logout: () => Promise<void>) => {
    onLeave();
    void submit(logout);
  };

  return (
    <Page>
      <Card padding="lg">
        <CardHeader title={t("nav.profile")} />
        <div className="flex flex-col gap-6">
          {result?.status === "connected" && <Alert tone="success">{t("account.google.connected")}</Alert>}
          {result?.status === "error" && <Alert tone="error">{t(googleError(result.code))}</Alert>}
          <PlayName />
          <MyStats key={user.id} />
        </div>
      </Card>
      <Card padding="lg" className="gap-4">
        <dl className="flex flex-col gap-3">
          {user.username && <Fact label={t("account.username")} value={user.username} />}
          {user.email && <Fact label={t("account.email")} value={user.email} />}
        </dl>
        {needsToVerify(user) && (
          <section className="flex flex-col gap-4 rounded-xl border border-border-primary p-4">
            <p className="text-sm leading-relaxed">{t("account.emails.verifyWhy")}</p>
            <VerifyCode />
          </section>
        )}
        <SeatWarning />
        {error && <Alert tone="error">{t(error)}</Alert>}
        <Button variant="secondary" fullWidth disabled={busy} onClick={() => leave(account.logout)}>
          {t("account.logout")}
        </Button>
        <Button fullWidth disabled={busy} onClick={() => leave(account.logoutEverywhere)}>
          {t("account.logoutEverywhere")}
        </Button>
        <AccountSettings user={user} />
      </Card>
    </Page>
  );
}

function PlayName() {
  return (
    <div className="rounded-xl bg-background-tertiary p-3">
      <NameEditor />
    </div>
  );
}

function Fact({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div>
      <dt className="text-sm text-foreground-tertiary">{label}</dt>
      <dd className="font-semibold break-words text-foreground-primary">{value}</dd>
    </div>
  );
}
