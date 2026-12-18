import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../app/api";
import { paths } from "../../app/paths";
import { withSession } from "../../net";
import { t, useLanguage } from "../../shared/i18n";
import { Alert, Button, Card, PlayIcon, UsersIcon } from "../../shared/ui";
import { NameEditor } from "../player/NameEditor";
import { TurnTimePicker } from "../player/TurnTimePicker";
import { useTurnSeconds } from "../player/turnTime";

type Busy = "quick" | "friend" | null;

/** Who you are, how long turns last, and the two ways to start a game. */
export function PlayPanel() {
  useLanguage();
  const navigate = useNavigate();
  const [turnSeconds, setTurnSeconds] = useTurnSeconds();
  const [busy, setBusy] = useState<Busy>(null);
  const [failed, setFailed] = useState(false);

  const start = async (kind: Exclude<Busy, null>) => {
    if (busy) return;
    setBusy(kind);
    setFailed(false);
    try {
      const code =
        kind === "quick"
          ? (await withSession(api, (token) => api.quickMatch(token, { turn_seconds: turnSeconds }))).invite_code
          : (await withSession(api, (token) => api.createRoom(token, { turn_seconds: turnSeconds, visibility: "private" })))
              .invite_code;
      navigate(paths.table(code), { state: { from: kind } });
    } catch {
      setFailed(true);
      setBusy(null);
    }
  };

  return (
    <Card className="gap-5">
      <NameEditor />

      <Button variant="primary" size="lg" fullWidth icon={<PlayIcon />} loading={busy === "quick"} disabled={busy !== null} onClick={() => start("quick")}>
        {t("home.quickMatch")}
      </Button>

      <TurnTimePicker value={turnSeconds} onChange={setTurnSeconds} />

      <Button variant="secondary" size="lg" fullWidth icon={<UsersIcon />} loading={busy === "friend"} disabled={busy !== null} onClick={() => start("friend")}>
        {t("home.playFriend")}
      </Button>

      {failed && <Alert tone="error">{t("home.startFailed")}</Alert>}
    </Card>
  );
}
