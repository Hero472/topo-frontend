import { useState, type FormEvent } from "react";
import { auth } from "../../app/api";
import { t, useLanguage } from "../../shared/i18n";
import { Alert, Button, Input } from "../../shared/ui";
import { account } from "./account";
import { useSubmit } from "./useSubmit";

/** The six digits from the email. Once they are right, the account says so and this goes away. */
export function VerifyCode() {
  useLanguage();
  const [code, setCode] = useState("");
  const [resent, setResent] = useState(false);
  const { busy, error, submit } = useSubmit({ invalid: "account.errors.code", 404: "account.errors.emailsOff" });

  const send = (event: FormEvent) => {
    event.preventDefault();
    setResent(false);
    void submit(async () => {
      await auth.verifyCode(code);
      await account.load();
    });
  };

  const resend = async () => {
    setResent(false);
    if (await submit(auth.resendCode)) setResent(true);
  };

  return (
    <form onSubmit={send} className="flex flex-col gap-3">
      <Input
        label={t("account.emails.code")}
        error={error && t(error)}
        value={code}
        // Pasted with spaces, or with the words around it.
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        required
        inputClassName="text-center text-xl tracking-[0.4em]"
      />
      {resent && <Alert tone="success">{t("account.emails.resent")}</Alert>}
      <Button type="submit" variant="primary" fullWidth loading={busy}>
        {t("account.emails.verify")}
      </Button>
      <Button fullWidth disabled={busy} onClick={() => void resend()}>
        {t("account.emails.resend")}
      </Button>
    </form>
  );
}
