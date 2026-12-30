import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { auth } from "../../app/api";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { Alert, Button, buttonClasses, Input } from "../../shared/ui";
import { AccountCard } from "./AccountPage";
import { comingFrom } from "./cameFrom";
import { useSubmit } from "./useSubmit";

/** `/forgot-password`: asks for the email with the link. Also how someone who came with Google gets a password. */
export default function ForgotPasswordPage() {
  useLanguage();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { busy, error, submit } = useSubmit({ 404: "account.errors.emailsOff" });

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (await submit(() => auth.forgotPassword(email.trim()))) setSent(true);
  };

  return (
    <AccountCard title={t("account.emails.forgotTitle")} subtitle={t("account.emails.forgotText")}>
      {sent ? (
        <Alert tone="success">{t("account.emails.sent")}</Alert>
      ) : (
        <form onSubmit={send} className="flex flex-col gap-4">
          <Input
            label={t("account.email")}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            autoFocus
            required
          />
          {error && <Alert tone="error">{t(error)}</Alert>}
          <Button type="submit" variant="primary" size="lg" fullWidth loading={busy}>
            {t("account.emails.send")}
          </Button>
        </form>
      )}
      <Link to={paths.login} state={comingFrom(location)} className={buttonClasses({ variant: "ghost", fullWidth: true })}>
        {t("account.login")}
      </Link>
    </AccountCard>
  );
}
