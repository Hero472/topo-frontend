import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { paths } from "../../app/paths";
import { t, useLanguage, type TranslationKeys } from "../../shared/i18n";
import { Alert, Button, buttonClasses, Input } from "../../shared/ui";
import { account } from "./account";
import { AccountCard, GuestOnly } from "./AccountPage";
import { checkPassword, checkUsername, USERNAME_MAX } from "./accountRules";
import { comingFrom } from "./cameFrom";
import { GoogleButton } from "./GoogleButton";
import { SeatWarning } from "./SeatWarning";
import { useSubmit } from "./useSubmit";

/** `/register` */
export default function RegisterPage() {
  return (
    <GuestOnly>
      <RegisterForm />
    </GuestOnly>
  );
}

/** Errors that belong to one field are shown under it. */
const usernameErrors: TranslationKeys[] = ["account.errors.username", "account.errors.usernameTaken"];
const passwordErrors: TranslationKeys[] = ["account.errors.passwordShort", "account.errors.passwordLong"];
const emailErrors: TranslationKeys[] = ["account.errors.emailTaken"];

function RegisterForm() {
  useLanguage();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { busy, error, setError, submit } = useSubmit();

  const send = (event: FormEvent) => {
    event.preventDefault();
    const problem = checkUsername(username) ?? checkPassword(password);
    if (problem) return setError(problem);
    void submit(() => account.register({ username: username.trim(), email: email.trim(), password }));
  };

  const under = (field: TranslationKeys[]) => (error && field.includes(error) ? t(error) : undefined);
  const general = error && ![...usernameErrors, ...passwordErrors, ...emailErrors].includes(error);

  return (
    <AccountCard title={t("account.registerTitle")} subtitle={t("account.registerText")}>
      <SeatWarning />
      <GoogleButton />
      <form onSubmit={send} className="flex flex-col gap-4">
        <Input
          label={t("account.username")}
          hint={t("account.usernameHint")}
          error={under(usernameErrors)}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={USERNAME_MAX}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <Input
          label={t("account.email")}
          error={under(emailErrors)}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <Input
          label={t("account.password")}
          hint={t("account.passwordHint")}
          error={under(passwordErrors)}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        {general && <Alert tone="error">{t(error)}</Alert>}
        <Button type="submit" variant="primary" size="lg" fullWidth loading={busy}>
          {t("account.register")}
        </Button>
      </form>
      <Link to={paths.login} state={comingFrom(location)} className={buttonClasses({ variant: "ghost", fullWidth: true })}>
        {t("account.haveAccount")}
      </Link>
    </AccountCard>
  );
}
