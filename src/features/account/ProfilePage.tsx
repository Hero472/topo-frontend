import { Link, useLocation } from "react-router-dom";
import { paths } from "../../app/paths";
import type { User } from "../../net";
import { t, useLanguage } from "../../shared/i18n";
import { Alert, Button, buttonClasses } from "../../shared/ui";
import { NameEditor } from "../player/NameEditor";
import { account, useAccount } from "./account";
import { AccountCard, AccountLoading, AccountUnavailable } from "./AccountPage";
import { comingFrom } from "./cameFrom";
import { SeatWarning } from "./SeatWarning";
import { useSubmit } from "./useSubmit";

/** `/profile`: your account, or how to get one. */
export default function ProfilePage() {
  const state = useAccount();
  if (state.status === "loading") return <AccountLoading />;
  if (state.status === "unavailable") return <AccountUnavailable />;
  return state.status === "user" ? <Profile user={state.user} /> : <GuestProfile />;
}

function GuestProfile() {
  useLanguage();
  const from = comingFrom(useLocation());

  return (
    <AccountCard title={t("account.guestTitle")} subtitle={t("account.guestText")}>
      <PlayName />
      <Link to={paths.register} state={from} className={buttonClasses({ variant: "primary", size: "lg", fullWidth: true })}>
        {t("account.register")}
      </Link>
      <Link to={paths.login} state={from} className={buttonClasses({ variant: "secondary", fullWidth: true })}>
        {t("account.login")}
      </Link>
    </AccountCard>
  );
}

function Profile({ user }: Readonly<{ user: User }>) {
  useLanguage();
  const { busy, error, submit } = useSubmit();

  return (
    <AccountCard title={t("nav.profile")}>
      <PlayName />
      <dl className="flex flex-col gap-3">
        {user.username && <Fact label={t("account.username")} value={user.username} />}
        {user.email && <Fact label={t("account.email")} value={user.email} />}
      </dl>
      <SeatWarning />
      {error && <Alert tone="error">{t(error)}</Alert>}
      <Button variant="secondary" fullWidth disabled={busy} onClick={() => void submit(account.logout)}>
        {t("account.logout")}
      </Button>
      <Button fullWidth disabled={busy} onClick={() => void submit(account.logoutEverywhere)}>
        {t("account.logoutEverywhere")}
      </Button>
    </AccountCard>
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
