import { useState, type FormEvent } from "react";
import { t, useLanguage, type TranslationKeys } from "../../shared/i18n";
import { Button, Input } from "../../shared/ui";
import { account } from "./account";
import { AccountCard } from "./AccountPage";
import { checkUsername, USERNAME_MAX } from "./accountRules";
import { useSubmit } from "./useSubmit";

/** On a form with only a username, that is what isn't right. */
const usernameOnly: Record<string, TranslationKeys> = { invalid: "account.errors.usernameInvalid" };

/** Whoever came with Google has no username yet. */
export function PickUsername({ onDone }: Readonly<{ onDone: () => void }>) {
  useLanguage();
  const [username, setUsername] = useState("");
  const { busy, error, setError, submit } = useSubmit(usernameOnly);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const problem = checkUsername(username);
    if (problem) return setError(problem);
    if (await submit(() => account.changeUsername(username.trim()))) onDone();
  };

  return (
    <AccountCard title={t("account.google.pickTitle")} subtitle={t("account.google.pickText")}>
      <form onSubmit={send} className="flex flex-col gap-4">
        <Input
          label={t("account.username")}
          hint={t("account.usernameHint")}
          error={error && t(error)}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={USERNAME_MAX}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          required
        />
        <Button type="submit" variant="primary" size="lg" fullWidth loading={busy}>
          {t("account.google.pick")}
        </Button>
      </form>
      <Button fullWidth disabled={busy} onClick={() => void submit(account.logout)}>
        {t("account.logout")}
      </Button>
    </AccountCard>
  );
}
