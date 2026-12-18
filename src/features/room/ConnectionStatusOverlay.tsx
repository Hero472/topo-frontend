import { Spinner } from "../../shared/ui";
import type { ConnectionStatus } from "./socket/useGameSocket";

interface ConnectionStatusOverlayProps {
  status: ConnectionStatus;
}

const content: Record<Exclude<ConnectionStatus, "open">, { title: string; message: string }> = {
  connecting: {
    title: "Connecting",
    message: "Connecting to the game...",
  },
  reconnecting: {
    title: "Reconnecting",
    message: "Connection lost. Trying again...",
  },
  error: {
    title: "Connection problem",
    message: "Unable to connect to the game.",
  },
  closed: {
    title: "Disconnected",
    message: "You are no longer connected to the game.",
  },
};

/** A pill at the top of the screen while the socket is not open. */
export default function ConnectionStatusOverlay({ status }: Readonly<ConnectionStatusOverlayProps>) {
  if (status === "open") return null;
  const { title, message } = content[status];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-[100] flex justify-center px-4">
      <div
        role="status"
        className="flex items-center gap-3 rounded-xl border border-border-secondary bg-background-inverse/95 px-4 py-3 text-foreground-inverse shadow-lg backdrop-blur"
      >
        <Spinner className="text-lg" />
        <div className="flex flex-col gap-0.5">
          <strong className="text-sm">{title}</strong>
          <span className="text-xs opacity-70">{message}</span>
        </div>
      </div>
    </div>
  );
}
