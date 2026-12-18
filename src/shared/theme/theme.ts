import { useSyncExternalStore } from "react";
import { readSetting, writeSetting } from "../lib/storage";

export type Theme = "light" | "dark";

/** Also read by the inline script in index.html, which applies the theme before the first paint. */
export const THEME_STORAGE_KEY = "topo.theme";

const darkQuery = "(prefers-color-scheme: dark)";

/** The saved choice wins; otherwise follow the device setting. */
export function resolveTheme(saved: string | null, systemPrefersDark: boolean): Theme {
  if (saved === "light" || saved === "dark") return saved;
  return systemPrefersDark ? "dark" : "light";
}

function systemPrefersDark(): boolean {
  return typeof matchMedia === "function" && matchMedia(darkQuery).matches;
}

let current: Theme = resolveTheme(readSetting(THEME_STORAGE_KEY), systemPrefersDark());
const listeners = new Set<() => void>();

function apply(theme: Theme) {
  if (typeof document === "undefined") return; // tests run without a DOM
  document.documentElement.classList.toggle("dark", theme === "dark");
}

function update(theme: Theme) {
  if (theme === current) return;
  current = theme;
  apply(theme);
  listeners.forEach((listener) => listener());
}

/** Choose a theme and remember it. */
export function setTheme(theme: Theme): void {
  writeSetting(THEME_STORAGE_KEY, theme);
  update(theme);
}

apply(current);

// Until the player picks a theme, follow the device when it changes (e.g. at sunset).
if (typeof matchMedia === "function") {
  matchMedia(darkQuery).addEventListener("change", (event) => {
    if (readSetting(THEME_STORAGE_KEY) === null) update(event.matches ? "dark" : "light");
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getTheme = () => current;

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, getTheme);
}
