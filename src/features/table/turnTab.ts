import { t } from "../../shared/i18n";

/** The site's icon, as `index.html` names it. */
export const ICON = "/icon.svg";

/** The icon with a brass dot in its corner: your turn came while you were in another tab. */
export const ICON_WITH_DOT =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0e3b2c"/>' +
      '<path transform="translate(12 12) scale(4)" fill="#d9b45f" d="M5 .5C5 .5.7 3.8.7 6.2c0 1.4 1.1 2.3 2.4 2.3.7 0 1.3-.3 1.6-.8-.1.9-.5 1.5-1.1 1.9h2.8c-.6-.4-1-1-1.1-1.9.3.5.9.8 1.6.8 1.3 0 2.4-.9 2.4-2.3C9.3 3.8 5 .5 5 .5Z"/>' +
      '<circle cx="50" cy="14" r="12" fill="#e2c27a" stroke="#0e3b2c" stroke-width="4"/></svg>',
  );

/**
 * What the browser tab shows at the table: the title during your turn, and
 * the dot while your turn waits in a tab you aren't looking at. `missed`
 * says the turn came, or is still going, while the tab was hidden.
 */
export function turnTab(yourTurn: boolean, missed: boolean): { title?: string; icon: string } {
  if (!yourTurn) return { icon: ICON };
  return { title: `● ${t("table.game.yourTurn")}`, icon: missed ? ICON_WITH_DOT : ICON };
}
