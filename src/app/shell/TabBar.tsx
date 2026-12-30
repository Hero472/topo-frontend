import { NavLink, useLocation } from "react-router-dom";
import { t, useLanguage } from "../../shared/i18n";
import { cn } from "../../shared/lib/cn";
import { comingFrom } from "../../features/account/cameFrom";
import { navItems } from "./navItems";

/** Phone and tablet navigation: tabs along the bottom edge, clear of the home indicator. */
export default function TabBar() {
  useLanguage();
  const location = useLocation();

  return (
    <nav
      aria-label={t("nav.main")}
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 bg-wood-900 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          state={item.to === "/profile" ? comingFrom(location) : undefined}
          end={item.to === "/"}
          className={({ isActive }) =>
            cn(
              "flex min-h-touch flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-brand-primary",
              isActive ? "text-brand-secondary" : "text-wood-muted",
            )
          }
        >
          <span className="text-[22px]" aria-hidden="true">{item.icon}</span>
          {t(item.label)}
        </NavLink>
      ))}
    </nav>
  );
}
