import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../app/api";
import { paths } from "../../app/paths";
import { withSession, type PublicRoom } from "../../net";
import { t, useLanguage } from "../../shared/i18n";
import { cn } from "../../shared/lib/cn";
import { Alert, BotIcon, Button, Card, PlayIcon, UsersIcon } from "../../shared/ui";
import { NameEditor } from "../player/NameEditor";
import { TurnTimePicker } from "../player/TurnTimePicker";
import { useTurnSeconds } from "../player/turnTime";
import { BotModal } from "./BotModal";
import { CreateTableModal } from "./CreateTableModal";
import { quickMatchRooms } from "./quickMatchRooms";

interface Props {
  /** The open tables, or null while they aren't known. */
  rooms: PublicRoom[] | null;
}

/** Who you are, how long turns last, and the ways to start a game: with someone, or against a bot. */
export function PlayPanel({ rooms }: Readonly<Props>) {
  useLanguage();
  const navigate = useNavigate();
  const [turnSeconds, setTurnSeconds] = useTurnSeconds();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [vsBot, setVsBot] = useState(false);

  const waiting = rooms && quickMatchRooms(rooms, turnSeconds).length;

  const quickMatch = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const { invite_code } = await withSession(api, (token) => api.quickMatch(token, { turn_seconds: turnSeconds }));
      navigate(paths.table(invite_code));
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  return (
    <Card className="gap-5">
      <NameEditor />

      <div className="flex flex-col gap-2">
        <Button variant="primary" size="lg" fullWidth icon={<PlayIcon />} loading={busy} onClick={quickMatch}>
          {t("home.quickMatch")}
        </Button>
        {/* Keeps its line while loading, so nothing below jumps. */}
        <p className={cn("min-h-5 text-center text-sm", waiting ? "font-medium text-brand-secondary" : "text-foreground-tertiary")}>
          {waiting === null ? "" : waiting > 0 ? `${t("home.waiting")} ${waiting}` : t("home.noneWaiting")}
        </p>
      </div>

      <TurnTimePicker value={turnSeconds} onChange={setTurnSeconds} />

      <Button variant="secondary" size="lg" fullWidth icon={<UsersIcon />} disabled={busy} onClick={() => setCreating(true)}>
        {t("home.createTable")}
      </Button>

      <Button variant="secondary" size="lg" fullWidth icon={<BotIcon />} disabled={busy} onClick={() => setVsBot(true)}>
        {t("home.playBot")}
      </Button>

      {failed && <Alert tone="error">{t("home.startFailed")}</Alert>}

      <CreateTableModal open={creating} onClose={() => setCreating(false)} turnSeconds={turnSeconds} onTurnSecondsChange={setTurnSeconds} />
      <BotModal open={vsBot} onClose={() => setVsBot(false)} turnSeconds={turnSeconds} onTurnSecondsChange={setTurnSeconds} />
    </Card>
  );
}
