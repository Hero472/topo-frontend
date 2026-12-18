import type { ReactNode } from "react";
import type { TranslationKeys } from "../../shared/i18n";
import { BookIcon, PlayIcon, TrophyIcon, UserIcon, UsersIcon } from "../../shared/ui";

export interface NavItem {
  to: string;
  label: TranslationKeys;
  icon: ReactNode;
  /** Shown with a "Soon" tag until player accounts exist. */
  soon?: boolean;
  /** Only in the phone tab bar (desktop has the account chip instead). */
  phoneOnly?: boolean;
}

/** The app's main sections, in order. Sidebar, rail and tab bar all read this list. */
export const navItems: NavItem[] = [
  { to: "/", label: "nav.play", icon: <PlayIcon /> },
  { to: "/friends", label: "nav.friends", icon: <UsersIcon />, soon: true },
  { to: "/leaderboard", label: "nav.leaderboard", icon: <TrophyIcon />, soon: true },
  { to: "/learn", label: "nav.learn", icon: <BookIcon /> },
  { to: "/profile", label: "nav.profile", icon: <UserIcon />, soon: true, phoneOnly: true },
];
