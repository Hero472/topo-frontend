import { useId, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../app/api";
import { paths } from "../../app/paths";
import { withSession, type Visibility } from "../../net";
import { t, useLanguage } from "../../shared/i18n";
import { cn } from "../../shared/lib/cn";
import { Alert, Button, Input, Modal, Switch } from "../../shared/ui";
import { TurnTimePicker } from "../player/TurnTimePicker";
import { loadTableChoices, saveTableChoices, TABLE_NAME_MAX, toRoomSettings } from "./tableSettings";

interface CreateTableModalProps {
  open: boolean;
  onClose: () => void;
  turnSeconds: number;
  onTurnSecondsChange: (seconds: number) => void;
}

const VISIBILITIES: Visibility[] = ["private", "public"];

/** Everything a new table can be set to. Creates it and goes there. */
export function CreateTableModal({ open, onClose, turnSeconds, onTurnSecondsChange }: Readonly<CreateTableModalProps>) {
  useLanguage();
  const navigate = useNavigate();
  const formId = useId();
  const [choices, setChoices] = useState(loadTableChoices);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setFailed(false);
    saveTableChoices(choices);
    try {
      const settings = toRoomSettings(choices, turnSeconds, name);
      const { invite_code } = await withSession(api, (token) => api.createRoom(token, settings));
      navigate(paths.table(invite_code));
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  // While the table is being created there is no going back: we are about to leave for it.
  const close = () => {
    if (busy) return;
    setFailed(false);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={t("home.create.title")}
      footer={
        <>
          <Button variant="ghost" disabled={busy} onClick={close}>
            {t("home.create.cancel")}
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={busy}>
            {t("home.create.submit")}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={create} className="flex flex-col gap-5">
        <VisibilityPicker value={choices.visibility} onChange={(visibility) => setChoices({ ...choices, visibility })} />
        <TurnTimePicker value={turnSeconds} onChange={onTurnSecondsChange} />
        <Input
          label={t("home.create.name")}
          hint={t("home.create.nameHint")}
          value={name}
          maxLength={TABLE_NAME_MAX}
          autoComplete="off"
          onChange={(e) => setName(e.target.value)}
        />
        <div className="flex flex-col gap-4">
          <Switch
            label={t("home.create.spectators")}
            checked={choices.spectators}
            onCheckedChange={(spectators) => setChoices({ ...choices, spectators })}
          />
          <Switch label={t("home.create.chat")} checked={choices.chat} onCheckedChange={(chat) => setChoices({ ...choices, chat })} />
        </div>
        {failed && <Alert tone="error">{t("home.create.failed")}</Alert>}
      </form>
    </Modal>
  );
}

/** Private or public, each with a line on how people get in. Real radio buttons, so arrow keys work. */
function VisibilityPicker({ value, onChange }: Readonly<{ value: Visibility; onChange: (visibility: Visibility) => void }>) {
  const name = useId();

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-foreground-tertiary">{t("home.create.who")}</legend>
      <div className="grid grid-cols-2 gap-2">
        {VISIBILITIES.map((visibility) => (
          <label
            key={visibility}
            className={cn(
              "flex cursor-pointer flex-col gap-0.5 rounded-xl border p-3 transition-colors duration-200",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-primary",
              visibility === value
                ? "border-brand-primary bg-brand-tertiary"
                : "border-border-primary bg-background-tertiary hover:bg-background-hover",
            )}
          >
            <input
              type="radio"
              name={name}
              value={visibility}
              checked={visibility === value}
              onChange={() => onChange(visibility)}
              className="sr-only"
            />
            <span className={cn("font-semibold", visibility === value ? "text-brand-secondary" : "text-foreground-primary")}>
              {t(`home.create.${visibility}`)}
            </span>
            <span className="text-sm leading-snug text-foreground-tertiary">{t(`home.create.${visibility}Hint`)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
