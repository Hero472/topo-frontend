import { RoomClient, type Action, type Envelope, type ReplyError, type Request, type RoomView, type ServerEvent } from "../../../net";
import { PROTOCOL_VERSION } from "../../../net/config";
import type { SocketLike } from "../../../net/RoomConnection";
import { legalMoves, type Source } from "../../game/rules/moves";
import { OPPONENT, PracticeGame, Refused, TURN_SECONDS, YOU, type PracticeSetup } from "./PracticeGame";

export interface PracticeOptions {
  setup: PracticeSetup;
  /**
   * What the opponent does each turn, after the draw. When it runs out, or a
   * move isn't possible, the opponent just stores a card on a side stack.
   */
  opponentTurns?: Action[][];
  names?: { you: string; opponent: string };
  /** Time between the opponent's moves, in ms, so you can follow them. */
  paceMs?: number;
}

const OPEN = 1;
const CLOSED = 3;

/**
 * A room for one lesson, in the browser. It speaks the server's protocol over
 * a pretend socket, so the table, the moves and the animations of a real game
 * work on it unchanged. To deal the lesson again, make a new one.
 */
export class PracticeRoom {
  readonly #game: PracticeGame;
  readonly #options: PracticeOptions;
  readonly #script: Action[][];
  /** What is left of the opponent's turn, or null before it begins. */
  #turnLeft: Action[] | null = null;
  #socket: PracticeSocket | null = null;
  #timer: ReturnType<typeof setTimeout> | null = null;

  constructor(options: PracticeOptions) {
    this.#options = options;
    this.#game = new PracticeGame(options.setup);
    this.#script = [...(options.opponentTurns ?? [])];
  }

  /** The player's side, for `<RoomProvider client={...}>`. */
  createClient(): RoomClient {
    const token = async () => "practice";
    return new RoomClient({
      inviteCode: "practice",
      wsBase: "practice:",
      tokens: { get: token, renew: token },
      createSocket: () => this.#connect(),
    });
  }

  /** The table as the player should see it now. */
  view() {
    return this.#game.view();
  }

  #connect(): SocketLike {
    this.#socket?.close();
    const socket = new PracticeSocket(
      (request) => this.#answer(socket, request),
      () => this.#pause(),
    );
    this.#socket = socket;
    if (this.#game.drawn || this.#game.result) {
      this.#welcome(socket, true);
    } else {
      // Only a turn that starts while the client watches is known to need its draw.
      this.#welcome(socket, false);
      socket.event({ type: "game_started", game: this.#game.view() });
    }
    this.#opponentNext();
    return socket;
  }

  /** Answers a request like the server: its events first, then the reply. */
  #answer(socket: PracticeSocket, { req_id, ...request }: Request & { req_id: number }): void {
    switch (request.type) {
      case "resync":
        this.#welcome(socket, true);
        return socket.reply(req_id);
      case "leave":
        socket.reply(req_id);
        return socket.end(1000);
      case "draw":
      case "open_scale":
      case "play_hand":
      case "play_personal":
      case "play_side":
      case "move_to_side":
      case "move_personal_to_side":
        try {
          for (const event of this.#game.play(YOU, request)) socket.event(event);
        } catch (err) {
          if (!(err instanceof Refused)) throw err;
          return socket.reply(req_id, { code: err.code, message: err.message });
        }
        socket.reply(req_id);
        return this.#opponentNext();
      default:
        return socket.reply(req_id, { code: "wrong_phase", message: "Not in a practice game" });
    }
  }

  // --- The opponent ---------------------------------------------------------

  /** Plans the opponent's next move, if it is their turn. */
  #opponentNext(): void {
    if (this.#timer || this.#game.result || this.#game.turn !== OPPONENT) return;
    this.#timer = setTimeout(() => {
      this.#timer = null;
      this.#opponentMove();
      this.#opponentNext();
    }, this.#options.paceMs ?? 900);
  }

  #opponentMove(): void {
    let events: ServerEvent[];
    if (!this.#game.drawn) {
      this.#turnLeft = [...(this.#script.shift() ?? [])];
      events = this.#game.play(OPPONENT, { type: "draw" });
    } else {
      const action = this.#turnLeft?.shift() ?? this.#quietMove();
      try {
        events = this.#game.play(OPPONENT, action);
      } catch (err) {
        if (!(err instanceof Refused)) throw err;
        this.#turnLeft = [];
        events = this.#game.play(OPPONENT, this.#quietMove());
      }
    }
    for (const event of events) this.#socket?.event(event);
  }

  /**
   * The quietest turn there is: a hand card on the shortest side stack. With
   * no hand left (the deck ran out), whatever can still move does.
   */
  #quietMove(): Action {
    const game = this.#game.view();
    const { hand, side } = game.boards[OPPONENT];
    if (hand.length === 0) {
      const sources: Source[] = [{ from: "personal" }, ...side.map((_, stack): Source => ({ from: "side", stack }))];
      return sources.flatMap((source) => legalMoves(game, game.boards[OPPONENT], source))[0].action;
    }
    const lengths = side.map((stack) => stack.length);
    return { type: "move_to_side", hand_idx: 0, stack_idx: lengths.indexOf(Math.min(...lengths)) };
  }

  /** Nobody is watching: the opponent waits for the player to come back. */
  #pause(): void {
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
  }

  // --------------------------------------------------------------------------

  #welcome(socket: PracticeSocket, started: boolean): void {
    const { names = { you: "", opponent: "Rex" } } = this.#options;
    const { result } = this.#game;
    const room: RoomView = {
      settings: { name: "", turn_seconds: TURN_SECONDS, allow_spectators: false, chat: false, visibility: "private", bot: "rex" },
      host: YOU,
      seats: [
        { player_id: "you", name: names.you, ready: started && !result, connected: true },
        { player_id: "opponent", name: names.opponent, ready: true, connected: true, bot: "rex" },
      ],
      spectators: 0,
      seat_requests: [],
      watchers: [],
      last_result: result,
      score: this.#game.score,
      chat: [],
      ...(started && !result ? { phase: "playing", game: this.#game.view() } : { phase: "lobby" }),
    };
    socket.event({
      type: "welcome",
      protocol: PROTOCOL_VERSION,
      server_now: Date.now(),
      you: { player_id: "you", seat: YOU },
      room,
    });
  }
}

type Message = { kind: "event"; event: ServerEvent } | { kind: "reply"; req_id: number; ok: boolean; error?: ReplyError };

/** The browser's end of a socket whose other end is a `PracticeRoom`. */
class PracticeSocket implements SocketLike {
  readyState = OPEN;
  onmessage: SocketLike["onmessage"] = null;
  onclose: SocketLike["onclose"] = null;
  onerror: SocketLike["onerror"] = null;
  #seq = 0;
  readonly #onRequest: (request: Request & { req_id: number }) => void;
  readonly #onGone: () => void;

  constructor(onRequest: (request: Request & { req_id: number }) => void, onGone: () => void) {
    this.#onRequest = onRequest;
    this.#onGone = onGone;
  }

  send(data: string): void {
    if (this.readyState === OPEN) this.#onRequest(JSON.parse(data));
  }

  close(): void {
    if (this.readyState !== OPEN) return;
    this.readyState = CLOSED;
    this.#onGone();
  }

  event(event: ServerEvent): void {
    this.#deliver({ kind: "event", event });
  }

  reply(req_id: number, error?: ReplyError): void {
    this.#deliver({ kind: "reply", req_id, ok: !error, ...(error && { error }) });
  }

  /** The room hangs up, after what it already said has arrived. */
  end(code: number): void {
    queueMicrotask(() => {
      if (this.readyState !== OPEN) return;
      this.close();
      this.onclose?.({ code, reason: "" });
    });
  }

  /** A moment later, as from a network: whoever opened the socket is listening by then. */
  #deliver(message: Message): void {
    const envelope: Envelope = { seq: ++this.#seq, ...message };
    const data = JSON.stringify(envelope);
    queueMicrotask(() => {
      if (this.readyState === OPEN) this.onmessage?.({ data });
    });
  }
}
