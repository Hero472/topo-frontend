import { isFaceUp, type Card, type ServerEvent, type Suit } from "../../../net";

/** One line of the game's log. Piles count from 0. */
export type LogEntry =
  | { kind: "started" }
  | { kind: "drew"; seat: number; count: number }
  | { kind: "played"; seat: number; card: Card; fromPersonal: boolean; to: { zone: "scale" | "side"; index: number } }
  | { kind: "completed"; scale: number }
  | { kind: "timeout" | "stuck"; seat: number };

const MAX_ENTRIES = 300;

/**
 * The log after a server event; the same array when the event isn't worth a
 * line. The server keeps no history, so it starts when the page opens, and
 * again with each game.
 */
export function addToLog(log: LogEntry[], event: ServerEvent): LogEntry[] {
  const add = (entry: LogEntry) => [...log, entry].slice(-MAX_ENTRIES);

  switch (event.type) {
    case "game_started":
      return [{ kind: "started" }];
    case "card_moved": {
      const { from, to, card } = event;
      if (from.zone === "dealer" && to.zone === "hand") {
        // The server sends one move per card; a draw reads as one line.
        const last = log.at(-1);
        if (last?.kind === "drew" && last.seat === to.seat) return [...log.slice(0, -1), { ...last, count: last.count + 1 }];
        return add({ kind: "drew", seat: to.seat, count: 1 });
      }
      if (!("seat" in from) || !isFaceUp(card)) return log;
      const fromPersonal = from.zone === "personal";
      if (to.zone === "scale") return add({ kind: "played", seat: from.seat, card, fromPersonal, to: { zone: "scale", index: to.scale } });
      if (to.zone === "side") return add({ kind: "played", seat: from.seat, card, fromPersonal, to: { zone: "side", index: to.stack } });
      return log;
    }
    case "scale_completed":
      return add({ kind: "completed", scale: event.scale });
    case "turn":
      // The event names the next player; the turn that ended was the other one's.
      return event.ended_by === "move" ? log : add({ kind: event.ended_by, seat: 1 - event.seat });
    default:
      return log;
  }
}

const suits: Record<Suit, string> = { hearts: "♥", diamonds: "♦", clubs: "♣", spades: "♠" };
const ranks: Record<number, string> = { 1: "A", 11: "J", 12: "Q", 13: "K" };

/** "9♥", "K♠". */
export const cardLabel = (card: Card): string => `${ranks[card.value] ?? card.value}${suits[card.suit]}`;
