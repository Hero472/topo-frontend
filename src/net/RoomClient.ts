import type { Action, PlayerId, Reaction, RoomSettings, ServerEvent } from "./bindings";
import { createApi, type TopoApi } from "./api";
import { wsBase } from "./config";
import { RoomConnection, type ConnectionStatus, type SocketLike } from "./RoomConnection";
import { initialRoomState, roomReducer, type LocalAction, type RoomState } from "./roomReducer";
import { ensureSession, renewSession } from "./session";

export interface RoomClientOptions {
  inviteCode: string;
  /** The `#k=` part of an invite link. */
  inviteKey?: string;
  api?: TopoApi;
  /** Defaults to the configured backend (see config.ts). */
  wsBase?: string;
  createSocket?: (url: string) => SocketLike;
  requestTimeoutMs?: number;
  /** Where tokens come from. Defaults to this device's saved session (session.ts). */
  tokens?: { get: () => Promise<string>; renew: () => Promise<string> };
}

type Listener = () => void;
type EventListener = (event: ServerEvent) => void;

/**
 * Everything about one room, for one player: the live state, the connection
 * status, and every action as a method. Works without React; the hooks in
 * `react/` are a thin layer over `subscribe` and `getState`.
 *
 * Every action returns a promise that resolves when the server accepts it
 * (the state is already updated by then) and rejects with a `RequestError`
 * whose `code` says why not (`not_your_turn`, `invalid_move`, ...).
 */
export class RoomClient {
  readonly inviteCode: string;
  readonly #connection: RoomConnection;
  #state: RoomState = initialRoomState;
  #status: ConnectionStatus;
  readonly #listeners = new Set<Listener>();
  readonly #eventListeners = new Set<EventListener>();

  constructor(options: RoomClientOptions) {
    this.inviteCode = options.inviteCode;
    const api = options.api ?? createApi();
    this.#connection = new RoomConnection({
      wsBase: options.wsBase ?? wsBase(),
      inviteCode: options.inviteCode,
      inviteKey: options.inviteKey,
      getToken: options.tokens?.get ?? (async () => (await ensureSession(api)).token),
      renewToken: options.tokens?.renew ?? (async () => (await renewSession(api)).token),
      createSocket: options.createSocket,
      requestTimeoutMs: options.requestTimeoutMs,
      onEvent: (event) => this.#onEvent(event),
      onStatus: (status) => {
        this.#status = status;
        this.#emit();
      },
    });
    this.#status = this.#connection.status;
  }

  // --- Reading ------------------------------------------------------------

  getState = (): RoomState => this.#state;

  getStatus = (): ConnectionStatus => this.#status;

  /** Calls `listener` after any change to the state or the status. */
  subscribe = (listener: Listener): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** Every server event as it arrives: for moments like reactions, sounds or toasts. */
  onEvent = (listener: EventListener): (() => void) => {
    this.#eventListeners.add(listener);
    return () => this.#eventListeners.delete(listener);
  };

  // --- Connection ---------------------------------------------------------

  /** Connects; safe to call again after `disconnect`. */
  connect = (): void => this.#connection.start();

  /** Closes the socket but keeps the seat (for the grace period). Use `leave` to give it up. */
  disconnect = (): void => this.#connection.stop();

  /** Reconnects now instead of waiting out the backoff. */
  retryNow = (): void => this.#connection.retryNow();

  // --- Lobby --------------------------------------------------------------

  ready = () => this.#send({ type: "player_ready" });
  notReady = () => this.#send({ type: "not_ready" });
  playAgain = () => this.#send({ type: "play_again" });
  /** Gives up the seat; the socket then closes with "left". */
  leave = () => this.#send({ type: "leave" });
  /** Asks for the whole room again, if the state looks wrong. */
  resync = () => this.#send({ type: "resync" });
  requestSeat = () => this.#send({ type: "request_seat" });

  answerSeatRequest = async (playerId: PlayerId, accept: boolean) => {
    await this.#send({ type: "answer_seat_request", player_id: playerId, accept });
    this.#apply({ type: "local/seat_request_answered", player_id: playerId });
  };

  newInviteLink = () => this.#send({ type: "new_invite_link" });
  remove = (playerId: PlayerId) => this.#send({ type: "remove", player_id: playerId });

  /** Changes some settings, keeping the rest (the server wants every field). */
  updateSettings = (patch: Partial<RoomSettings>) => {
    const current = this.#state.status === "in_room" ? this.#state.room.settings : null;
    if (!current) return Promise.reject(new Error("Not in a room yet"));
    return this.#send({ type: "update_settings", settings: { ...current, ...patch } });
  };

  chat = (text: string) => this.#send({ type: "chat", text });
  react = (reaction: Reaction) => this.#send({ type: "react", reaction });

  // --- Game moves (only on your turn) ---------------------------------------

  /** Every turn starts with this. */
  draw = () => this.#send({ type: "draw" });
  /** Puts an Ace from your hand on an empty scale slot. */
  openScale = (handIdx: number) => this.#send({ type: "open_scale", hand_idx: handIdx });
  playHand = (handIdx: number, scaleIdx: number) => this.#send({ type: "play_hand", hand_idx: handIdx, scale_idx: scaleIdx });
  playPersonal = (scaleIdx: number) => this.#send({ type: "play_personal", scale_idx: scaleIdx });
  playSide = (stackIdx: number, scaleIdx: number) =>
    this.#send({ type: "play_side", stack_idx: stackIdx, scale_idx: scaleIdx });
  /** Ends your turn. */
  moveToSide = (handIdx: number, stackIdx: number) =>
    this.#send({ type: "move_to_side", hand_idx: handIdx, stack_idx: stackIdx });
  movePersonalToSide = (stackIdx: number) => this.#send({ type: "move_personal_to_side", stack_idx: stackIdx });
  /** Any of the moves above, as the rules in `features/game/rules` build them. */
  play = (action: Action) => this.#send(action);

  // ---------------------------------------------------------------------

  #send(request: Parameters<RoomConnection["request"]>[0]): Promise<void> {
    return this.#connection.request(request);
  }

  #onEvent(event: ServerEvent): void {
    this.#apply(event);
    for (const listener of this.#eventListeners) listener(event);
    // `player_joined` carries no player_id (a protocol gap): fetch the room
    // again so the new seat has one (the host needs it to remove someone).
    if (event.type === "player_joined") this.resync().catch(() => {});
  }

  #apply(event: ServerEvent | LocalAction): void {
    const next = roomReducer(this.#state, event);
    if (next === this.#state) return;
    this.#state = next;
    this.#emit();
  }

  #emit(): void {
    for (const listener of this.#listeners) listener();
  }
}
