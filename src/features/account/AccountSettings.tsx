import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { auth } from "../../app/api";
import { paths } from "../../app/paths";
import type { User } from "../../net";
import { t, useLanguage, type TranslationKeys } from "../../shared/i18n";
import { Alert, Button, buttonClasses, Input, Modal } from "../../shared/ui";
import { account } from "./account";
import { checkPassword, checkUsername, needsToVerify, USERNAME_MAX } from "./accountRules";
import { afterGoogle } from "./google";
import { useSubmit } from "./useSubmit";

type Setting = "username" | "password" | "connect" | "disconnect" | "delete";

/** What can be changed about an account, each in a dialog of its own. */
export function AccountSettings({ user }: Readonly<{ user: User }>) {
  useLanguage();
  const [open, setOpen] = useState<Setting | null>(null);
  const [saved, setSaved] = useState(false);
  const verified = !needsToVerify(user);
  const google = user.providers?.includes("google");

  const show = (setting: Setting) => {
    setSaved(false);
    setOpen(setting);
  };
  const dialog = {
    user,
    onClose: () => setOpen(null),
    onDone: () => {
      setOpen(null);
      setSaved(true);
    },
  };

  return (
    <section className="mt-2 flex flex-col gap-3 border-t border-border-primary pt-5">
      <h2 className="font-display text-2xl text-foreground-primary">{t("account.settings.title")}</h2>
      {saved && <Alert tone="success">{t("account.settings.saved")}</Alert>}
      {/* The server refuses these until the email is verified, and the page says so above. */}
      {verified && (
        <>
          <Button fullWidth onClick={() => show("username")}>
            {t("account.settings.changeUsername")}
          </Button>
          {user.has_password ? (
            <Button fullWidth onClick={() => show("password")}>
              {t("account.settings.changePassword")}
            </Button>
          ) : (
            // The way to a first password is the same as to a forgotten one.
            <Link to={paths.forgotPassword} className={buttonClasses({ fullWidth: true })}>
              {t("account.settings.createPassword")}
            </Link>
          )}
          {user.providers && !google && (
            <Button fullWidth onClick={() => show("connect")}>
              {t("account.settings.connectGoogle")}
            </Button>
          )}
          {/* Without a password, Google is their only way in. */}
          {google && user.has_password && (
            <Button fullWidth onClick={() => show("disconnect")}>
              {t("account.settings.disconnectGoogle")}
            </Button>
          )}
        </>
      )}
      <Button variant="danger" fullWidth onClick={() => show("delete")}>
        {t("account.settings.delete")}
      </Button>

      {open === "username" && <UsernameDialog {...dialog} />}
      {open === "password" && <PasswordDialog {...dialog} />}
      {open === "connect" && (
        <ConfirmDialog
          {...dialog}
          title={t("account.settings.connectGoogle")}
          text={t("account.settings.connectText")}
          onConfirm={async (password) => {
            const url = await auth.connectGoogle(password);
            afterGoogle.save(undefined);
            window.location.assign(url);
          }}
          // The page is about to go to Google.
          onDone={() => {}}
        />
      )}
      {open === "disconnect" && (
        <ConfirmDialog
          {...dialog}
          title={t("account.settings.disconnectGoogle")}
          text={t("account.settings.disconnectText")}
          onConfirm={async (password) => {
            await auth.disconnectGoogle(password);
            await account.load();
          }}
        />
      )}
      {open === "delete" && (
        <ConfirmDialog
          {...dialog}
          danger
          title={t("account.settings.delete")}
          text={t("account.settings.deleteText")}
          onConfirm={account.deleteAccount}
        />
      )}
    </section>
  );
}

interface DialogProps {
  user: User;
  onClose: () => void;
  onDone: () => void;
}

function UsernameDialog({ user, onClose, onDone }: Readonly<DialogProps>) {
  const [username, setUsername] = useState(user.username ?? "");
  const { busy, error, setError, submit } = useSubmit({ invalid: "account.errors.usernameInvalid" });

  const send = async () => {
    const problem = checkUsername(username);
    if (problem) return setError(problem);
    if (await submit(() => account.changeUsername(username.trim()))) onDone();
  };

  return (
    <FormDialog title={t("account.settings.changeUsername")} action={t("account.settings.save")} busy={busy} onSend={send} onClose={onClose}>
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
        required
      />
    </FormDialog>
  );
}

function PasswordDialog({ onClose, onDone }: Readonly<DialogProps>) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const { busy, error, setError, submit } = useSubmit();
  const aboutCurrent = error === "account.errors.wrongPassword";

  const send = async () => {
    const problem = checkPassword(next);
    if (problem) return setError(problem);
    if (await submit(() => account.changePassword(current, next))) onDone();
  };

  return (
    <FormDialog title={t("account.settings.changePassword")} action={t("account.settings.save")} busy={busy} onSend={send} onClose={onClose}>
      <p>{t("account.settings.otherDevices")}</p>
      <PasswordInput label="account.settings.currentPassword" value={current} onChange={setCurrent} error={aboutCurrent ? error : null} />
      <PasswordInput isNew label="account.emails.newPassword" value={next} onChange={setNext} error={aboutCurrent ? null : error} />
    </FormDialog>
  );
}

interface ConfirmProps extends DialogProps {
  title: string;
  text: string;
  danger?: boolean;
  onConfirm: (password?: string) => Promise<void>;
}

/** Asks for the password first. Whoever has none must have logged in just now, which the server checks. */
function ConfirmDialog({ user, title, text, danger, onConfirm, onClose, onDone }: Readonly<ConfirmProps>) {
  const [password, setPassword] = useState("");
  const { busy, error, submit } = useSubmit(user.has_password ? undefined : { forbidden: "account.errors.loginAgain" });

  const send = async () => {
    if (await submit(() => onConfirm(user.has_password ? password : undefined))) onDone();
  };

  return (
    <FormDialog title={title} action={title} danger={danger} busy={busy} onSend={send} onClose={onClose}>
      <p>{text}</p>
      {user.has_password ? (
        <PasswordInput label="account.password" value={password} onChange={setPassword} error={error} />
      ) : (
        error && <Alert tone="error">{t(error)}</Alert>
      )}
    </FormDialog>
  );
}

interface PasswordInputProps {
  label: TranslationKeys;
  value: string;
  onChange: (value: string) => void;
  error: TranslationKeys | null;
  isNew?: boolean;
}

function PasswordInput({ label, value, onChange, error, isNew = false }: Readonly<PasswordInputProps>) {
  return (
    <Input
      label={t(label)}
      hint={isNew ? t("account.passwordHint") : undefined}
      error={error && t(error)}
      type="password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoComplete={isNew ? "new-password" : "current-password"}
      required
    />
  );
}

interface FormDialogProps {
  title: string;
  action: string;
  danger?: boolean;
  busy: boolean;
  onSend: () => Promise<void> | void;
  onClose: () => void;
  children: ReactNode;
}

function FormDialog({ title, action, danger = false, busy, onSend, onClose, children }: Readonly<FormDialogProps>) {
  const formId = useId();
  const close = () => {
    if (!busy) onClose();
  };
  const send = (event: FormEvent) => {
    event.preventDefault();
    void onSend();
  };

  return (
    <Modal
      open
      onClose={close}
      title={title}
      footer={
        <>
          <Button disabled={busy} onClick={close}>
            {t("account.settings.cancel")}
          </Button>
          <Button type="submit" form={formId} variant={danger ? "danger" : "primary"} loading={busy}>
            {action}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={send} className="flex flex-col gap-4">
        {children}
      </form>
    </Modal>
  );
}
