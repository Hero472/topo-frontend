import type { SeatView } from "../../net";
import { t } from "../../shared/i18n";

/**
 * The name to show for a seat: a bot's own name (Rex, Lenora, Joule, Winston), a person's as they chose
 * it. Nothing for an empty seat.
 */
export function seatName(seat: SeatView | null | undefined): string | undefined {
  if (!seat) return undefined;
  return seat.bot ? t(`table.bot.${seat.bot}`) : seat.name;
}
