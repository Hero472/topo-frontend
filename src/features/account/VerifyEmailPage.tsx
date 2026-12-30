import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { auth } from "../../app/api";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { Alert, Button, buttonClasses, Input } from "../../shared/ui";
import { account, useAccount } from "./account";
import { AccountCard, AccountLoading, AccountUnavailable } from "./AccountPage";
import { needsToVerify } from "./accountRules";
import { whereFrom } from "./cameFrom";
import { useLinkToken } from "./useLinkToken";
import { useSubmit } from "./useSubmit";
import { VerifyCode } from "./VerifyCode";

/** `/verify-email`: from the link in the email, or right after registering, to type the code. */
export default function VerifyEmailPage() {
  const token = useLinkToken();
  return token ? <FromLink token={token} /> : <WithCode />;
}

/** The link may open on a device where nobody is logged in, so it asks for the password. */
function FromLink({ token }: Readonly<{ token: string }>) {
  useLanguage();
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const { busy, error, submit } = useSubmit({ invalid: "account.errors.link", 404: "account.errors.emailsOff" });

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!(await submit(() => auth.verifyLink(token, password)))) return;
    setDone(true);
    void account.load();
  };

  if (done) {
    return (
      <AccountCard title={t("account.emails.verifyTitle")}>
        <Alert tone="success">{t("account.emails.verified")}</Alert>
        <Link to={paths.profile} className={buttonClasses({ variant: "primary", fullWidth: true })}>
          {t("account.emails.continue")}
        </Link>
      </AccountCard>
    );
  }

  return (
    <AccountCard title={t("account.emails.verifyTitle")} subtitle={t("account.emails.linkText")}>
      <form onSubmit={send} className="flex flex-col gap-4">
        <Input
          label={t("account.password")}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          autoFocus
          required
        />
        {error && <Alert tone="error">{t(error)}</Alert>}
        <Button type="submit" variant="primary" size="lg" fullWidth loading={busy}>
          {t("account.emails.verify")}
        </Button>
      </form>
    </AccountCard>
  );
}

function WithCode() {
  useLanguage();
  const state = useAccount();
  const next = whereFrom(useLocation()) ?? paths.profile;
  if (state.status === "loading") return <AccountLoading />;
  if (state.status === "unavailable") return <AccountUnavailable />;
  if (state.status === "guest") return <Navigate to={paths.login} replace />;
  if (!needsToVerify(state.user)) return <Navigate to={next} replace />;

  return (
    <AccountCard title={t("account.emails.verifyTitle")} subtitle={`${t("account.emails.verifyText")} ${state.user.email ?? ""}`}>
      <VerifyCode />
      <Link to={next} className={buttonClasses({ variant: "ghost", fullWidth: true })}>
        {t("account.emails.later")}
      </Link>
    </AccountCard>
  );
}
