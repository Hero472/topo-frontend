import { useId, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../app/api";
import { paths } from "../../app/paths";
import { withSession, type BotChoice } from "../../net";
import { t, useLanguage } from "../../shared/i18n";
import { cn } from "../../shared/lib/cn";
import { Alert, Badge, Button, Modal } from "../../shared/ui";
import { TurnTimePicker } from "../player/TurnTimePicker";
import { botRoomSettings, BOTS, loadBotChoice, saveBotChoice } from "./botTable";

interface BotModalProps {
  open: boolean;
  onClose: () => void;
  turnSeconds: number;
  onTurnSecondsChange: (seconds: number) => void;
}

/** Pick a bot and play it at once, at a private table of your own. */
export function BotModal({ open, onClose, turnSeconds, onTurnSecondsChange }: Readonly<BotModalProps>) {
  useLanguage();
  const navigate = useNavigate();
  const formId = useId();
  const [bot, setBot] = useState(loadBotChoice);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const start = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setFailed(false);
    saveBotChoice(bot);
    try {
      const settings = botRoomSettings(bot, turnSeconds);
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
      title={t("home.bot.title")}
      footer={
        <>
          <Button variant="ghost" disabled={busy} onClick={close}>
            {t("home.create.cancel")}
          </Button>
          <Button type="submit" form={formId} variant="primary" loading={busy}>
            {t("home.bot.submit")}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={start} className="flex flex-col gap-5">
        <BotPicker value={bot} onChange={setBot} />
        <TurnTimePicker value={turnSeconds} onChange={onTurnSecondsChange} />
        {failed && <Alert tone="error">{t("home.create.failed")}</Alert>}
      </form>
    </Modal>
  );
}

/** One card per bot, with a line on how it plays. Real radio buttons, so arrow keys work. */
function BotPicker({ value, onChange }: Readonly<{ value: BotChoice; onChange: (bot: BotChoice) => void }>) {
  const name = useId();

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-foreground-tertiary">{t("home.bot.which")}</legend>
      <div className="grid grid-cols-2 gap-2">
        {BOTS.map((bot) => (
          <label
            key={bot}
            className={cn(
              "flex cursor-pointer flex-col gap-0.5 rounded-xl border p-3 transition-colors duration-200",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-primary",
              bot === value ? "border-brand-primary bg-brand-tertiary" : "border-border-primary bg-background-tertiary hover:bg-background-hover",
            )}
          >
            <input type="radio" name={name} value={bot} checked={bot === value} onChange={() => onChange(bot)} className="sr-only" />
            <span className="flex flex-wrap items-center justify-between gap-1">
              <span className={cn("font-semibold", bot === value ? "text-brand-secondary" : "text-foreground-primary")}>{t(`table.bot.${bot}`)}</span>
              <Badge tone="neutral">{t(`table.bot.level.${bot}`)}</Badge>
            </span>
            <span className="text-sm leading-snug text-foreground-tertiary">{t(`home.bot.${bot}Hint`)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
