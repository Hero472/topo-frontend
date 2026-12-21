import { useState, type ReactNode } from "react";
import type { InRoom } from "../../../net";
import { t } from "../../../shared/i18n";
import { cn } from "../../../shared/lib/cn";
import { useMediaQuery } from "../../../shared/lib/useMediaQuery";
import { ChatIcon, Modal } from "../../../shared/ui";
import { useAudioUnlock } from "../../game/feedback/useGameFeedback";
import { reactionEmoji } from "./reactions";
import { SidePanel, UnreadMark, type PanelTab } from "./SidePanel";
import { useTableFeed } from "./useTableFeed";

/**
 * The table with its side panel: a column beside it on desktop, a sheet
 * behind a button on phones. It stays in place from the lobby through the
 * game to the result, so the log and the open tab do too.
 */
export function TableLayout({ state, children }: Readonly<{ state: InRoom; children: ReactNode }>) {
  const { room, you } = state;
  const { log, shown } = useTableFeed();
  useAudioUnlock();
  const wide = useMediaQuery("(min-width: 64rem)");
  const [tab, setTab] = useState<PanelTab>("chat");
  const [open, setOpen] = useState(false);

  // Nobody to talk to until there are two, or a game to look back on.
  const hasPanel = room.phase === "playing" || !room.seats.includes(null) || room.last_result !== null;

  const lastAt = room.chat.at(-1)?.at ?? 0;
  const [seenAt, setSeenAt] = useState(lastAt);
  const reading = tab === "chat" && hasPanel && (wide || open);
  const unread = reading || !room.settings.chat ? 0 : room.chat.filter((l) => l.at > seenAt && (l.seat === null || l.seat !== you.seat)).length;

  // Whatever was on screen until now has been seen.
  const leaveChat = () => {
    if (reading) setSeenAt(lastAt);
  };
  const changeTab = (next: PanelTab) => {
    leaveChat();
    setTab(next);
  };
  const close = () => {
    leaveChat();
    setOpen(false);
  };

  const panel = <SidePanel state={state} log={log} tab={tab} onTab={changeTab} unread={unread} onReacted={close} />;

  return (
    <div className="flex flex-1 gap-4">
      <div className="relative flex min-w-0 flex-1 flex-col">
        {children}
        <div aria-live="polite">
          {shown.map(({ id, seat, name, reaction }) => (
            <p
              key={id}
              className={cn(
                "pointer-events-none absolute left-1/2 z-40 flex max-w-full -translate-x-1/2 items-center gap-2 rounded-full border border-brand-primary/60 bg-background-secondary py-1 pr-4 pl-3 text-sm font-semibold text-foreground-primary shadow-lg",
                // Over the sender's own side of the table.
                seat !== null && seat === (you.seat ?? 0) ? "bottom-24" : "top-12",
              )}
            >
              <span className="text-3xl" aria-hidden="true">{reactionEmoji[reaction]}</span>
              <span className="truncate">{name}: {t(`table.reaction.${reaction}`)}</span>
            </p>
          ))}
        </div>
      </div>
      {hasPanel && wide && (
        <aside
          aria-label={t("table.panel.title")}
          className="sticky top-4 h-[calc(100dvh-2rem)] w-72 shrink-0 overflow-hidden rounded-2xl border border-border-primary bg-background-secondary xl:w-80"
        >
          {panel}
        </aside>
      )}
      {hasPanel && !wide && (
        <>
          {/* Level with the table's Leave button, in the corner it leaves free. */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="fixed right-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-30 flex h-9 items-center gap-1.5 rounded-full border border-border-secondary bg-background-secondary px-3 text-sm font-semibold text-foreground-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            <ChatIcon />
            {t(room.settings.chat ? "table.panel.chat" : "table.panel.log")}
            <UnreadMark count={unread} />
          </button>
          <Modal open={open} onClose={close} title={t("table.panel.title")}>
            <div className="-mx-5 -my-4 h-[55dvh]">{panel}</div>
          </Modal>
        </>
      )}
    </div>
  );
}
