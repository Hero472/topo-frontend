import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { paths } from "../../app/paths";
import { msUntil, useConnectionStatus, useRoom, useRoomActions, type InRoom, type SeatView } from "../../net";
import { t, useLanguage, type TranslationKeys } from "../../shared/i18n";
import { Alert, Badge, BotIcon, Button, ClockIcon } from "../../shared/ui";
import { forgetRoom, rememberRoom } from "../home/lastRoom";
import { formatTurnTime } from "../player/turnTime";
import { closeMessage } from "./closeMessage";
import { InvitePanel } from "./InvitePanel";
import { LiveTable } from "./LiveTable";
import { TableLayout } from "./panel/TableLayout";
import { resultToShow } from "./result";
import { seatName } from "./seatName";
import { ResultScreen } from "./ResultScreen";
import { Screen } from "./Screen";
import { useEnding } from "./useEnding";
import { useNow } from "./useNow";

/** Reasons that mean the seat is gone, so the menu should stop offering to rejoin. */
const SEAT_GONE = new Set(["room_closed", "room_full", "removed", "needs_invite"]);

/**
 * Everything around a game: connecting, knocking, waiting for an opponent
 * (searching, or with an invite to share), getting ready, and the result
 * once it ends. While the cards are dealt, the game table.
 */
export function WaitingScreen({ code }: Readonly<{ code: string }>) {
  useLanguage();
  const navigate = useNavigate();
  const state = useRoom();
  const status = useConnectionStatus();
  const client = useRoomActions();
  const [leaving, setLeaving] = useState(false);
  const { shown, finish } = useEnding(state);

  const seated = state.status === "in_room" && state.you.seat !== null;
  useEffect(() => {
    if (!seated) return;
    rememberRoom(code);
    // The invite key is used up once we sit down; keep it out of the address bar.
    if (globalThis.location.hash) history.replaceState(history.state, "", globalThis.location.pathname);
  }, [seated, code]);

  const closedReason = status.state === "closed" ? status.reason : null;
  useEffect(() => {
    if (closedReason && SEAT_GONE.has(closedReason)) forgetRoom();
  }, [closedReason]);

  const leave = async () => {
    setLeaving(true);
    try {
      await client.leave();
    } catch {
      // Offline: the seat is freed when the grace period runs out.
    }
    forgetRoom();
    navigate(paths.home);
  };

  if (closedReason && closedReason !== "left") {
    return (
      <Screen title={t("table.closed.title")}>
        <p className="text-center leading-relaxed">{t(closeMessage(closedReason))}</p>
        <Button variant="primary" size="lg" fullWidth onClick={() => navigate(paths.home)}>
          {t("table.backToMenu")}
        </Button>
      </Screen>
    );
  }

  if (state.status === "waiting") {
    return (
      <Screen title={t("table.connecting")} busy>
        <Button variant="ghost" fullWidth onClick={() => navigate(paths.home)}>
          {t("table.cancel")}
        </Button>
      </Screen>
    );
  }

  if (state.status === "knocking") {
    return (
      <Screen title={t("table.knocking.title")} subtitle={t("table.knocking.text")} busy>
        <Button variant="ghost" fullWidth loading={leaving} onClick={leave}>
          {t("table.cancel")}
        </Button>
      </Screen>
    );
  }

  const reconnecting = status.state === "reconnecting" && <Alert tone="warning">{t("table.reconnecting")}</Alert>;

  const ended = state.room.phase === "lobby" ? shown : null;

  return (
    <TableLayout state={state}>
      {reconnecting}
      {state.room.phase === "playing" || ended ? (
        // The same table goes on into the ending, with its last card still in the air.
        <LiveTable state={ended?.table ?? state} ending={ended?.ending} onEnded={finish} leaving={leaving} onLeave={leave} />
      ) : (
        <Lobby state={state} code={code} leaving={leaving} onLeave={leave} />
      )}
    </TableLayout>
  );
}

function Lobby({ state, code, leaving, onLeave }: Readonly<{ state: InRoom; code: string; leaving: boolean; onLeave: () => void }>) {
  const { ready, notReady, answerSeatRequest } = useRoomActions();
  const { room, you } = state;
  const now = useNow(room.phase === "countdown");
  const [busy, setBusy] = useState(false);
  // The lobby goes away during a game, so each result starts out not seen.
  const [resultSeen, setResultSeen] = useState(false);

  const mine = you.seat === null ? null : room.seats[you.seat];
  const theirs = you.seat === null ? null : room.seats[1 - you.seat];
  const turnTime = (
    <span className="inline-flex items-center gap-1">
      <ClockIcon aria-hidden="true" />
      {t("table.turnTime")} {formatTurnTime(room.settings.turn_seconds)}
    </span>
  );
  const leaveButton = (
    <Button variant="ghost" fullWidth loading={leaving} onClick={onLeave}>
      {theirs ? t("table.leave") : t("table.cancel")}
    </Button>
  );

  const toggleReady = async () => {
    setBusy(true);
    try {
      await (mine?.ready ? notReady() : ready());
    } catch {
      // The state shows what the server holds; nothing else to do.
    } finally {
      setBusy(false);
    }
  };

  const result = resultToShow(room);
  if (result && !resultSeen && room.phase === "lobby") {
    let next: ReactNode = null;
    if (mine && theirs) {
      next = (
        <>
          <ul className="flex flex-col gap-2">
            <SeatRow seat={theirs} />
          </ul>
          <Button variant={mine.ready ? "secondary" : "primary"} size="lg" fullWidth loading={busy} onClick={toggleReady}>
            {mine.ready ? t("table.found.notReady") : t("table.result.rematch")}
          </Button>
        </>
      );
    } else if (mine) {
      next = (
        <Button variant="primary" size="lg" fullWidth onClick={() => setResultSeen(true)}>
          {t("table.result.newOpponent")}
        </Button>
      );
    }
    return (
      <ResultScreen result={result} score={room.score} seats={room.seats} you={you.seat}>
        {next}
        <Button variant="ghost" fullWidth loading={leaving} onClick={onLeave}>
          {t("table.leave")}
        </Button>
      </ResultScreen>
    );
  }

  // Watching from the rail before the deal; once it starts, spectators see the table.
  if (you.seat === null) {
    return (
      <Screen title={t("table.spectating")} subtitle={turnTime}>
        {leaveButton}
      </Screen>
    );
  }

  if (!theirs) {
    if (room.settings.visibility === "public") {
      return (
        <Screen title={t("table.searching.title")} subtitle={turnTime} busy>
          <p className="text-center text-sm leading-relaxed text-foreground-tertiary">{t("table.searching.text")}</p>
          <InvitePanel code={code} />
          {leaveButton}
        </Screen>
      );
    }
    return (
      <Screen title={t("table.invite.title")} subtitle={turnTime}>
        {room.seat_requests.map((request) => (
          <div key={request.player_id} className="flex flex-wrap items-center gap-2 rounded-xl border border-brand-primary/60 bg-brand-tertiary p-3">
            <span className="flex-1 font-semibold text-foreground-primary">
              {request.name} {t("table.knock.wants")}
            </span>
            <Button size="sm" variant="primary" onClick={() => answerSeatRequest(request.player_id, true).catch(() => {})}>
              {t("table.knock.letIn")}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => answerSeatRequest(request.player_id, false).catch(() => {})}>
              {t("table.knock.no")}
            </Button>
          </div>
        ))}
        <InvitePanel code={code} inviteKey={room.invite_key} />
        {leaveButton}
      </Screen>
    );
  }

  let title: TranslationKeys = theirs.bot ? "table.bot.title" : "table.found.title";
  let action: ReactNode = (
    <Button variant={mine?.ready ? "secondary" : "primary"} size="lg" fullWidth loading={busy} onClick={toggleReady}>
      {mine?.ready ? t("table.found.notReady") : t("table.found.ready")}
    </Button>
  );
  if (room.phase === "countdown") {
    title = "table.found.starting";
    action = (
      <p className="text-center font-display text-5xl text-brand-primary" aria-live="polite">
        {Math.max(0, Math.ceil(msUntil(state, room.starts_at, now) / 1000))}
      </p>
    );
  }

  return (
    <Screen title={t(title)} subtitle={turnTime}>
      <ul className="flex flex-col gap-2">
        {mine && <SeatRow seat={mine} you />}
        <SeatRow seat={theirs} />
      </ul>
      {action}
      {leaveButton}
    </Screen>
  );
}

function SeatRow({ seat, you = false }: Readonly<{ seat: SeatView; you?: boolean }>) {
  const name = seatName(seat) ?? seat.name;
  let badge = <Badge tone="neutral">{t("table.seat.notReady")}</Badge>;
  // A bot is always there and always ready: say what it is instead.
  if (seat.bot) badge = <Badge tone="neutral">{t(`table.bot.level.${seat.bot}`)}</Badge>;
  else if (!seat.connected) badge = <Badge tone="warning">{t("table.seat.away")}</Badge>;
  else if (seat.ready) badge = <Badge tone="success">{t("table.seat.ready")}</Badge>;

  return (
    <li className="flex items-center gap-3 rounded-xl bg-background-tertiary p-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-border-secondary font-bold text-foreground-primary" aria-hidden="true">
        {seat.bot ? <BotIcon /> : name.charAt(0).toUpperCase()}
      </span>
      <span className="flex min-w-0 flex-1 items-baseline gap-1 font-semibold text-foreground-primary">
        <span className="truncate">{name}</span>
        {you && <span className="shrink-0 font-normal text-foreground-tertiary">({t("table.seat.you")})</span>}
      </span>
      {badge}
    </li>
  );
}
