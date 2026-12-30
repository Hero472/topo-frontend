import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { Alert, Button, buttonClasses, Input } from "../../shared/ui";
import { account } from "./account";
import { AccountCard, GuestOnly } from "./AccountPage";
import { comingFrom } from "./cameFrom";
import { GoogleButton } from "./GoogleButton";
import { SeatWarning } from "./SeatWarning";
import { useSubmit } from "./useSubmit";

/** `/login` */
export default function LoginPage() {
  return (
    <GuestOnly>
      <LoginForm />
    </GuestOnly>
  );
}

function LoginForm() {
  useLanguage();
  const location = useLocation();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const { busy, error, submit } = useSubmit({ unauthorized: "account.errors.wrongLogin", invalid: "account.errors.wrongLogin" });

  const send = (event: FormEvent) => {
    event.preventDefault();
    void submit(() => account.login(login.trim(), password));
  };

  return (
    <AccountCard title={t("account.loginTitle")}>
      <SeatWarning />
      <GoogleButton />
      <form onSubmit={send} className="flex flex-col gap-4">
        <Input
          label={t("account.loginField")}
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <Input
          label={t("account.password")}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
        <Link
          to={paths.forgotPassword}
          state={comingFrom(location)}
          className="inline-flex min-h-touch items-center self-start text-sm font-semibold text-brand-secondary hover:underline focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          {t("account.emails.forgot")}
        </Link>
        {error && <Alert tone="error">{t(error)}</Alert>}
        <Button type="submit" variant="primary" size="lg" fullWidth loading={busy}>
          {t("account.login")}
        </Button>
      </form>
      <Link to={paths.register} state={comingFrom(location)} className={buttonClasses({ variant: "ghost", fullWidth: true })}>
        {t("account.noAccount")}
      </Link>
    </AccountCard>
  );
}
