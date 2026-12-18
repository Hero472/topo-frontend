import { MoonIcon, SunIcon, Switch } from "../ui";
import { setTheme, useTheme } from "./theme";

export default function ThemeToggle() {
  const theme = useTheme();
  const isDark = theme === "dark";

  return (
    <Switch
      checked={isDark}
      onCheckedChange={(dark) => setTheme(dark ? "dark" : "light")}
      aria-label="Dark mode"
      label={
        <span className="flex items-center text-lg text-foreground-tertiary" aria-hidden="true">
          {isDark ? <MoonIcon /> : <SunIcon />}
        </span>
      }
    />
  );
}
