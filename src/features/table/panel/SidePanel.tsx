import { useId, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { RequestError, useRoomActions, type ChatLine, type InRoom, type Reaction } from "../../../net";
import { t } from "../../../shared/i18n";
import { cn } from "../../../shared/lib/cn";
import { Alert, IconButton, Input, SendIcon } from "../../../shared/ui";
import { cardLabel, type LogEntry } from "./log";
import { reactionEmoji, reactions } from "./reactions";
import { seatName } from "../seatName";

export type PanelTab = "chat" | "log" | "reactions";

/** The server's limit for one line. */
const MAX_CHAT = 200;

interface Props {
  state: InRoom;
  log: LogEntry[];
  tab: PanelTab;
  onTab: (tab: PanelTab) => void;
  /** Chat lines not seen yet. */
  unread: number;
  /** After a reaction is sent. */
  onReacted?: () => void;
}

/** Chat, the game's log and quick reactions, one tab each. With chat turned off for the table, only the log. */
export function SidePanel({ state, log, tab, onTab, unread, onReacted }: Readonly<Props>) {
  const id = useId();
  const tabs: PanelTab[] = state.room.settings.chat ? ["chat", "log", "reactions"] : ["log"];
  const current = tabs.includes(tab) ? tab : "log";

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(tabs.indexOf(current) + step + tabs.length) % tabs.length];
    onTab(next);
    document.getElementById(`${id}-${next}`)?.focus();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div role="tablist" className="flex shrink-0 border-b border-border-primary" onKeyDown={onKeyDown}>
        {tabs.map((key) => (
          <button
            key={key}
            id={`${id}-${key}`}
            type="button"
            role="tab"
            aria-selected={key === current}
            aria-controls={`${id}-panel`}
            tabIndex={key === current ? 0 : -1}
            onClick={() => onTab(key)}
            className={cn(
              "flex h-touch flex-1 items-center justify-center gap-1.5 border-b-2 text-sm font-semibold transition-colors",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-primary",
              key === current
                ? "border-brand-primary text-foreground-primary"
                : "border-transparent text-foreground-tertiary hover:text-foreground-primary",
            )}
          >
            {t(`table.panel.${key}`)}
            {key === "chat" && <UnreadMark count={unread} />}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${current}`} className="flex min-h-0 flex-1 flex-col">
        {current === "chat" && <ChatTab lines={state.room.chat} you={state.you.seat} />}
        {current === "log" && <LogTab log={log} seats={state.room.seats} />}
        {current === "reactions" && <ReactionsTab onReacted={onReacted} />}
      </div>
    </div>
  );
}

export function UnreadMark({ count }: Readonly<{ count: number }>) {
  if (count === 0) return null;
  return (
    <span className="min-w-5 rounded-full bg-brand-primary px-1.5 text-center text-xs leading-5 font-bold text-foreground-inverse">
      {count}
      <span className="sr-only"> {t("table.panel.unread")}</span>
    </span>
  );
}

/** A list that keeps its newest line, at the bottom, in view. */
function Lines({ empty, label, children }: Readonly<{ empty: string | null; label: string; children: ReactNode }>) {
  if (empty) return <p className="flex flex-1 items-center justify-center p-4 text-center text-sm text-foreground-tertiary">{empty}</p>;
  return (
    // Reversed, the box starts scrolled to its end and stays there as lines arrive.
    <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain" tabIndex={0} role="log" aria-label={label}>
      <ol className="mb-auto flex flex-col gap-1.5 p-3 text-sm">{children}</ol>
    </div>
  );
}

const sendError = (err: unknown) =>
  t(err instanceof RequestError && err.code === "too_fast" ? "table.play.tooFast" : "table.panel.notSent");

function ChatTab({ lines, you }: Readonly<{ lines: ChatLine[]; you: number | null }>) {
  const { chat } = useRoomActions();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const line = text.trim();
    if (!line || sending) return;
    setSending(true);
    setError(null);
    try {
      await chat(line);
      setText("");
    } catch (err) {
      setError(sendError(err)); // the text stays, to try again
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Lines empty={lines.length === 0 ? t("table.panel.noChat") : null} label={t("table.panel.chat")}>
        {lines.map((line, i) => (
          <li key={`${line.at}-${i}`} className="wrap-anywhere text-foreground-secondary">
            <span className={cn("font-semibold", line.seat !== null && line.seat === you ? "text-brand-primary" : "text-foreground-primary")}>{line.name}</span>{" "}
            {line.text}
          </li>
        ))}
      </Lines>
      {error && <Alert tone="error" className="mx-3">{error}</Alert>}
      <form onSubmit={send} className="flex shrink-0 items-center gap-1 p-3">
        <Input
          aria-label={t("table.panel.write")}
          placeholder={t("table.panel.write")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_CHAT}
          readOnly={sending}
          autoComplete="off"
          enterKeyHint="send"
          className="min-w-0 flex-1"
        />
        <IconButton type="submit" aria-label={t("table.panel.send")} icon={<SendIcon />} disabled={!text.trim()} />
      </form>
    </>
  );
}

function LogTab({ log, seats }: Readonly<{ log: LogEntry[]; seats: InRoom["room"]["seats"] }>) {
  return (
    <Lines empty={log.length === 0 ? t("table.panel.noLog") : null} label={t("table.panel.log")}>
      {log.map((entry, i) => (
        <li key={i} className="text-foreground-secondary">
          {"seat" in entry && <span className="font-semibold text-foreground-primary">{seatName(seats[entry.seat]) ?? t("table.result.gone")} </span>}
          {logText(entry)}
        </li>
      ))}
    </Lines>
  );
}

function logText(entry: LogEntry): string {
  switch (entry.kind) {
    case "started":
      return t("table.panel.started");
    case "drew":
      return `${t("table.panel.drew")} ${entry.count}`;
    case "played": {
      const pile = t(entry.to.zone === "scale" ? "board.scaleTitle" : "board.sideTitle");
      const from = entry.fromPersonal ? ` (${t("board.personal")})` : "";
      return `${cardLabel(entry.card)}${from} → ${pile} ${entry.to.index + 1}`;
    }
    case "completed":
      return `${t("board.scaleTitle")} ${entry.scale + 1}: ${t("table.panel.completed")}`;
    case "timeout":
      return t("table.panel.timeout");
    case "stuck":
      return t("table.panel.stuck");
  }
}

function ReactionsTab({ onReacted }: Readonly<{ onReacted?: () => void }>) {
  const { react } = useRoomActions();
  const [error, setError] = useState<string | null>(null);

  const send = async (reaction: Reaction) => {
    setError(null);
    try {
      await react(reaction);
      onReacted?.();
    } catch (err) {
      setError(sendError(err));
    }
  };

  return (
    <div className="flex flex-col gap-3 overflow-y-auto p-3">
      <div className="grid grid-cols-2 gap-2">
        {reactions.map((reaction) => (
          <button
            key={reaction}
            type="button"
            onClick={() => send(reaction)}
            className="flex min-h-touch items-center gap-2 rounded-xl bg-background-tertiary px-3 py-2 text-left text-sm font-semibold text-foreground-primary transition-colors hover:bg-border-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            <span className="text-2xl" aria-hidden="true">{reactionEmoji[reaction]}</span>
            {t(`table.reaction.${reaction}`)}
          </button>
        ))}
      </div>
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  );
}
