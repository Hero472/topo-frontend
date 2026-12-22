import type {
  BoardView,
  CardView,
  ChatLine,
  GameView,
  PhaseView,
  PlayerId,
  RoomView,
  SeatView,
  ServerEvent,
  You,
  Zone,
} from "./bindings";
import { isFaceUp } from "./rules";

/** How much chat the room remembers (the server keeps the same). */
const CHAT_LIMIT = 50;

export type RoomState =
  /** Connected (or connecting) but the server hasn't spoken yet. */
  | { status: "waiting" }
  /** A private room: the host was asked to let us in. */
  | { status: "knocking" }
  | InRoom;

export interface InRoom {
  status: "in_room";
  you: You;
  room: RoomView;
  /** Server clock minus device clock, in ms: add it to Date.now() to get server time. */
  clockOffset: number;
  /**
   * Whether the current turn's draw has happened (every turn starts with one).
   * `null` when we joined mid-turn and can't tell yet.
   */
  turnDrawn: boolean | null;
}

/** Changes the client makes itself, when an answer has no event of its own. */
export type LocalAction = { type: "local/seat_request_answered"; player_id: PlayerId };

export const initialRoomState: RoomState = { status: "waiting" };

/**
 * Applies one server event (or local action) to the room. Pure: the same
 * state and event always give the same result, and nothing is mutated.
 * `now` is the device clock, used only to measure the server's clock offset.
 */
export function roomReducer(state: RoomState, event: ServerEvent | LocalAction, now: number = Date.now()): RoomState {
  switch (event.type) {
    case "welcome":
      return {
        status: "in_room",
        you: event.you,
        room: event.room,
        clockOffset: event.server_now - now,
        turnDrawn: event.room.phase === "playing" ? null : false,
      };
    case "knocking":
      return { status: "knocking" };
  }

  if (state.status !== "in_room") return state;
  const { room } = state;

  switch (event.type) {
    case "player_joined": {
      const seat: SeatView = { player_id: "", name: event.name, ready: false, connected: true };
      // A new pair: the server starts the score over.
      const score = { wins: [0, 0] as [number, number], draws: 0 };
      return withRoom(state, { seats: setSeat(room.seats, event.seat, seat), host: room.host ?? event.seat, score });
    }
    case "player_left": {
      const seats = setSeat(room.seats, event.seat, null);
      const other = seats.findIndex((s) => s !== null);
      const host = room.host === event.seat ? (other === -1 ? null : other) : room.host;
      const next = withRoom(state, { seats, host });
      return room.phase === "countdown" ? withPhase(next, { phase: "lobby" }) : next;
    }
    case "player_ready": {
      const next = updateSeat(state, event.seat, { ready: event.ready });
      return !event.ready && room.phase === "countdown" ? withPhase(next, { phase: "lobby" }) : next;
    }
    case "player_renamed": {
      const rename = <T extends { player_id: PlayerId; name: string }>(list: T[]) =>
        list.map((item) => (item.player_id === event.player_id ? { ...item, name: event.name } : item));
      const next = withRoom(state, { seat_requests: rename(room.seat_requests), watchers: rename(room.watchers) });
      return event.seat === null ? next : updateSeat(next, event.seat, { name: event.name });
    }
    case "connection":
      return updateSeat(state, event.seat, { connected: event.connected, grace_until: event.grace_until });
    case "countdown":
      return withPhase(state, { phase: "countdown", starts_at: event.starts_at });
    case "game_started":
      return { ...withPhase(withRoom(state, { last_result: null }), { phase: "playing", game: event.game }), turnDrawn: false };
    case "game_over": {
      const seats = unready(room.seats);
      return withPhase(withRoom(state, { last_result: event.result, score: event.score, seats }), { phase: "lobby" });
    }
    case "settings_changed": {
      const seats = unready(room.seats);
      const next = withRoom(state, { settings: event.settings, seats });
      return room.phase === "countdown" ? withPhase(next, { phase: "lobby" }) : next;
    }
    case "seat_requested":
      if (room.seat_requests.some((r) => r.player_id === event.player_id)) return state;
      return withRoom(state, { seat_requests: [...room.seat_requests, { player_id: event.player_id, name: event.name }] });
    case "local/seat_request_answered":
      return withRoom(state, { seat_requests: room.seat_requests.filter((r) => r.player_id !== event.player_id) });
    case "invite_link":
      return withRoom(state, { invite_key: event.key });
    case "chat": {
      const line: ChatLine = { seat: event.seat, name: event.name, text: event.text, at: event.at };
      return withRoom(state, { chat: [...room.chat, line].slice(-CHAT_LIMIT) });
    }
    case "card_moved": {
      const next = updateGame(state, (game) => putInto(takeFrom(game, event.from), event.to, event.card));
      // A turn starts with a draw, so a draw or any other move by the player
      // whose turn it is means the draw has happened.
      const game = currentGame(next);
      const byTurnPlayer = game !== null && movedBy(event.from, event.to) === game.turn.seat;
      return byTurnPlayer ? { ...next, turnDrawn: true } : next;
    }
    case "personal_pile_updated":
      return updateGame(state, (game) => updateBoard(game, event.seat, () => ({ personal: event.pile })));
    case "scale_completed":
      return updateGame(state, (game) => ({ ...game, scales: game.scales.map((s, i) => (i === event.scale ? null : s)) }));
    case "dealer_updated":
      return updateGame(state, (game) => ({ ...game, dealer: event.dealer }));
    case "turn": {
      const next = updateGame(state, (game) => ({ ...game, turn: { seat: event.seat, number: event.number, ends_at: event.ends_at } }));
      return { ...next, turnDrawn: false };
    }
    // Moments, not state: the client passes them on to listeners.
    case "reaction":
    case "seat_request_declined":
      return state;
  }
}

/** The running game, if the room is playing. */
export function currentGame(state: RoomState): GameView | null {
  return state.status === "in_room" && state.room.phase === "playing" ? state.room.game : null;
}

// ---------------------------------------------------------------------------

type RoomBase = Omit<Extract<RoomView, { phase: "lobby" }>, "phase">;

function withRoom(state: InRoom, patch: Partial<RoomBase>): InRoom {
  return { ...state, room: { ...state.room, ...patch } };
}

/** Swaps the room's phase, dropping the old phase's fields. */
function withPhase(state: InRoom, phase: PhaseView): InRoom {
  const base: Record<string, unknown> = { ...state.room };
  delete base.phase;
  delete base.starts_at;
  delete base.game;
  return { ...state, room: { ...(base as RoomBase), ...phase } };
}

function setSeat(seats: RoomView["seats"], seat: number, value: SeatView | null): RoomView["seats"] {
  return seats.map((s, i) => (i === seat ? value : s)) as RoomView["seats"];
}

/** Everyone has to get ready again. A bot is always ready. */
function unready(seats: RoomView["seats"]): RoomView["seats"] {
  return seats.map((s) => (s ? { ...s, ready: s.bot !== undefined } : s)) as RoomView["seats"];
}

function updateSeat(state: InRoom, seat: number, patch: Partial<SeatView>): InRoom {
  const current = state.room.seats[seat];
  if (!current) return state;
  const updated: SeatView = { ...current, ...patch };
  if (patch.connected) delete updated.grace_until;
  return withRoom(state, { seats: setSeat(state.room.seats, seat, updated) });
}

function updateGame(state: InRoom, change: (game: GameView) => GameView): InRoom {
  if (state.room.phase !== "playing") return state;
  return { ...state, room: { ...state.room, game: change(state.room.game) } };
}

function updateBoard(game: GameView, seat: number, change: (board: BoardView) => Partial<BoardView>): GameView {
  return { ...game, boards: game.boards.map((b) => (b.seat === seat ? { ...b, ...change(b) } : b)) };
}

function takeFrom(game: GameView, zone: Zone): GameView {
  switch (zone.zone) {
    case "dealer":
      return { ...game, dealer: { ...game.dealer, count: Math.max(0, game.dealer.count - 1), preview: game.dealer.preview.slice(1) } };
    case "hand":
      return updateBoard(game, zone.seat, (b) => ({ hand: b.hand.filter((_, i) => i !== zone.index) }));
    case "personal":
      // The next top card arrives in `personal_pile_updated`.
      return updateBoard(game, zone.seat, (b) => ({
        personal: { count: Math.max(0, b.personal.count - 1), top: null, colors: b.personal.colors },
      }));
    case "side":
      return updateBoard(game, zone.seat, (b) => ({
        side: b.side.map((stack, i) => (i === zone.stack ? stack.slice(0, -1) : stack)) as BoardView["side"],
      }));
    case "scale":
      return {
        ...game,
        scales: game.scales.map((s, i) => (i === zone.scale && s ? { ...s, cards: s.cards.slice(0, -1) } : s)),
      };
  }
}

function putInto(game: GameView, zone: Zone, card: CardView): GameView {
  switch (zone.zone) {
    case "dealer":
      return { ...game, dealer: { ...game.dealer, count: game.dealer.count + 1 } };
    case "hand":
      return updateBoard(game, zone.seat, (b) => {
        const hand = [...b.hand];
        hand.splice(Math.min(zone.index, hand.length), 0, card);
        return { hand };
      });
    case "personal":
      return updateBoard(game, zone.seat, (b) => ({
        personal: { ...b.personal, count: b.personal.count + 1, top: isFaceUp(card) ? card : b.personal.top },
      }));
    case "side":
      if (!isFaceUp(card)) return game;
      return updateBoard(game, zone.seat, (b) => ({
        side: b.side.map((stack, i) => (i === zone.stack ? [...stack, card] : stack)) as BoardView["side"],
      }));
    case "scale": {
      if (!isFaceUp(card)) return game;
      const scales = [...game.scales];
      const scale = scales[zone.scale];
      scales[zone.scale] = scale ? { ...scale, cards: [...scale.cards, card] } : { scale_idx: zone.scale, cards: [card] };
      return { ...game, scales };
    }
  }
}

/** The seat whose card moved, if a player's own zone was involved. */
function movedBy(from: Zone, to: Zone): number | null {
  if (from.zone === "hand" || from.zone === "personal" || from.zone === "side") return from.seat;
  if (from.zone === "dealer" && to.zone === "hand") return to.seat;
  return null;
}
