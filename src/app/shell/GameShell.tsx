import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

/**
 * The frame for a room (lobby and table): only the icon rail on desktop,
 * and nothing on phones, so the table gets the whole screen.
 */
export default function GameShell() {
  return (
    <div className="flex min-h-dvh">
      <Sidebar collapsed />
      <main className="flex min-w-0 flex-1 flex-col px-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:py-4">
        <Outlet />
      </main>
    </div>
  );
}
