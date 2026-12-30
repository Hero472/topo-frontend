import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { auth } from "../../app/api";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { Alert, Button, buttonClasses, Input } from "../../shared/ui";
import { account } from "./account";
import { AccountCard } from "./AccountPage";
import { checkPassword } from "./accountRules";
import { useLinkToken } from "./useLinkToken";
import { useSubmit } from "./useSubmit";

/** `/reset-password?token=…`: from the link in the email. */
export default function ResetPasswordPage() {
  useLanguage();
  const token = useLinkToken();
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const { busy, error, setError, submit } = useSubmit({ invalid: "account.errors.link", 404: "account.errors.emailsOff" });
  if (!token) return <Navigate to={paths.forgotPassword} replace />;

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const problem = checkPassword(password);
    if (problem) return setError(problem);
    if (!(await submit(() => auth.resetPassword(token, password)))) return;
    setDone(true);
    void account.load(); // It logs out everywhere, here too.
  };

  if (done) {
    return (
      <AccountCard title={t("account.emails.forgotTitle")}>
        <Alert tone="success">{t("account.emails.resetDone")}</Alert>
        <Link to={paths.login} className={buttonClasses({ variant: "primary", fullWidth: true })}>
          {t("account.login")}
        </Link>
      </AccountCard>
    );
  }

  return (
    <AccountCard title={t("account.emails.forgotTitle")} subtitle={t("account.emails.resetText")}>
      <form onSubmit={send} className="flex flex-col gap-4">
        <Input
          label={t("account.emails.newPassword")}
          hint={t("account.passwordHint")}
          error={error && t(error)}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          autoFocus
          required
        />
        <Button type="submit" variant="primary" size="lg" fullWidth loading={busy}>
          {t("account.emails.reset")}
        </Button>
      </form>
      {error === "account.errors.link" && (
        <Link to={paths.forgotPassword} className={buttonClasses({ variant: "secondary", fullWidth: true })}>
          {t("account.emails.send")}
        </Link>
      )}
    </AccountCard>
  );
}
