import { useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { api } from "../api";
import { t, useLanguage } from "../../shared/i18n";
import LanguageSelector from "../../shared/i18n/LanguageSelector";
import { cn } from "../../shared/lib/cn";
import { buttonClasses } from "../../shared/ui";
import { useAccount } from "../../features/account/account";
import { comingFrom } from "../../features/account/cameFrom";
import { loadPlayerName, usePlayerName } from "../../features/player/playerName";
import { navItems } from "./navItems";

interface SidebarProps {
  /** Icons only: used during a game so the table gets the room. */
  collapsed?: boolean;
}

const itemBase =
  "flex items-center gap-3 rounded-xl font-semibold text-wood-text transition-colors duration-200 hover:bg-wood-800 hover:text-foreground-primary focus-visible:outline-2 focus-visible:outline-brand-primary";

/** Desktop navigation: the wooden frame on the left. */
export default function Sidebar({ collapsed = false }: Readonly<SidebarProps>) {
  useLanguage();
  const name = usePlayerName();
  const account = useAccount();
  const location = useLocation();

  // The sidebar is on every page (hidden on phones), so a first-time visitor gets the
  // guest name the server picks wherever they land. Offline is fine: it says "Guest".
  useEffect(() => {
    if (name === null) loadPlayerName(api).catch(() => {});
  }, [name]);

  return (
    <nav
      aria-label={t("nav.main")}
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col gap-1 bg-wood-900 py-5 lg:flex",
        collapsed ? "w-18 items-center px-3" : "w-58 px-3.5",
      )}
    >
      <Link
        to="/"
        className={cn(
          "mb-4 flex items-center gap-2.5 rounded-xl font-display text-foreground-primary focus-visible:outline-2 focus-visible:outline-brand-primary",
          collapsed ? "justify-center text-3xl" : "px-2.5 text-4xl",
        )}
      >
        <span className="text-brand-primary" aria-hidden="true">♠</span>
        {collapsed ? <span className="sr-only">Topo</span> : "Topo"}
      </Link>

      {navItems
        .filter((item) => !item.phoneOnly)
        .map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            aria-label={collapsed ? t(item.label) : undefined}
            title={collapsed ? t(item.label) : undefined}
            className={({ isActive }) =>
              cn(
                itemBase,
                collapsed ? "size-12 justify-center text-xl" : "h-11.5 px-3 text-[15px]",
                isActive && "bg-wood-700 text-brand-secondary hover:bg-wood-700 hover:text-brand-secondary",
              )
            }
          >
            <span className="text-xl" aria-hidden="true">{item.icon}</span>
            {!collapsed && (
              <>
                <span className="flex-1">{t(item.label)}</span>
                {item.soon && (
                  <span className="rounded-md bg-wood-800 px-1.5 py-0.5 text-[11px] font-semibold text-wood-muted">
                    {t("nav.soon")}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}

      {!collapsed && (
        <Link to="/" className={buttonClasses({ variant: "primary", className: "mx-1 mt-3.5" })}>
          {t("nav.playNow")}
        </Link>
      )}

      <div className={cn("mt-auto flex flex-col gap-2.5", collapsed && "items-center")}>
        {!collapsed && <LanguageSelector up />}
        <NavLink
          to="/profile"
          state={comingFrom(location)}
          aria-label={collapsed ? t("nav.profile") : undefined}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-2.5 rounded-xl p-2.5 text-foreground-primary transition-colors hover:bg-wood-800 focus-visible:outline-2 focus-visible:outline-brand-primary",
              isActive ? "bg-wood-700" : "bg-wood-800/60",
            )
          }
        >
          <span className="flex size-9.5 items-center justify-center rounded-xl bg-border-secondary text-base font-bold" aria-hidden="true">
            {name ? name.charAt(0).toUpperCase() : "?"}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{name ?? t("nav.guest")}</span>
              <span className="block text-xs text-wood-muted">{t(account.status === "user" ? "nav.viewProfile" : account.status === "guest" ? "nav.signIn" : "nav.profile")}</span>
            </span>
          )}
        </NavLink>
      </div>
    </nav>
  );
}
