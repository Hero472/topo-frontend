import { Link, Outlet } from "react-router-dom";
import LanguageSelector from "../../shared/i18n/LanguageSelector";
import Sidebar from "./Sidebar";
import TabBar from "./TabBar";

/**
 * The frame for every page except the game table: a sidebar on desktop,
 * a top bar and bottom tabs on phones and tablets.
 */
export default function AppShell() {
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-15 items-center gap-2 bg-wood-900 pr-3 pl-4.5 pt-[env(safe-area-inset-top)] lg:hidden">
          <Link to="/" className="mr-auto font-display text-[26px] text-foreground-primary">
            <span className="text-brand-primary" aria-hidden="true">♠</span> Topo
          </Link>
          <LanguageSelector />
        </header>
        {/* Bottom padding keeps content clear of the tab bar on phones. */}
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pt-4 pb-28 sm:px-6 lg:px-8 lg:py-7">
          <Outlet />
        </main>
      </div>
      <TabBar />
    </div>
  );
}
