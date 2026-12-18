import type { Envelope, ErrorCode, Request, ServerEvent } from "./bindings";
import { backoffDelay, closePolicy, type CloseReason } from "./closeCodes";
import { PROTOCOL_VERSION } from "./config";

/** Where the room socket is in its life. */
export type ConnectionStatus =
  | { state: "connecting" }
  | { state: "open" }
  | { state: "reconnecting"; attempt: number; reason: CloseReason }
  | { state: "closed"; reason: CloseReason; code: number; message: string };

/** A request the server refused, or that never got an answer. */
export class RequestError extends Error {
  readonly code: ErrorCode | "disconnected" | "timeout";

  constructor(code: RequestError["code"], message: string) {
    super(message);
    this.name = "RequestError";
    this.code = code;
  }
}

/** The parts of a WebSocket the connection uses, so tests can pass a fake. */
export interface SocketLike {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: ((event: { code: number; reason: string }) => void) | null;
  onerror: ((event: unknown) => void) | null;
}

export interface RoomConnectionOptions {
  /** e.g. `wss://topo.example` */
  wsBase: string;
  inviteCode: string;
  /** The `#k=` part of an invite link, if there was one. */
  inviteKey?: string;
  /** The session token; called before every connect. */
  getToken: () => Promise<string>;
  /** A new session's token, after the server said it forgot ours (4001). */
  renewToken: () => Promise<string>;
  onEvent: (event: ServerEvent) => void;
  onStatus: (status: ConnectionStatus) => void;
  createSocket?: (url: string) => SocketLike;
  /** How long a request may wait for its reply. */
  requestTimeoutMs?: number;
  random?: () => number;
}

const OPEN = 1;
const RATE_LIMIT_WAIT_MS = 5_000;

interface Pending {
  resolve: () => void;
  reject: (error: RequestError) => void;
  timer: ReturnType<typeof setTimeout>;
}

/**
 * One player's socket to one room (protocol v1). It knows nothing about the
 * game: it turns envelopes into events and replies, matches replies to
 * requests by `req_id`, and reconnects as the close code says.
 */
export class RoomConnection {
  readonly #options: RoomConnectionOptions;
  #socket: SocketLike | null = null;
  #status: ConnectionStatus = { state: "connecting" };
  #pending = new Map<number, Pending>();
  #nextReqId = 1;
  #lastSeq = 0;
  /** Failed connects in a row; back to 0 once the server speaks. */
  #attempt = 0;
  #renewedSession = false;
  #retryTimer: ReturnType<typeof setTimeout> | null = null;
  #stopped = true;

  constructor(options: RoomConnectionOptions) {
    this.#options = options;
  }

  get status(): ConnectionStatus {
    return this.#status;
  }

  /** Connects (again, after `stop`). Calling it while running does nothing. */
  start(): void {
    if (!this.#stopped) return;
    this.#stopped = false;
    this.#attempt = 0;
    this.#setStatus({ state: "connecting" });
    void this.#connect();
  }

  /** Closes the socket without leaving the room: the seat is kept for the grace period. */
  stop(): void {
    this.#stopped = true;
    this.#clearRetry();
    const socket = this.#socket;
    this.#socket = null;
    socket?.close(1000);
    this.#rejectAll("Disconnected");
  }

  /** Skips the wait before the next reconnect, e.g. when the device comes back online. */
  retryNow(): void {
    if (this.#stopped || this.#status.state !== "reconnecting" || !this.#retryTimer) return;
    this.#clearRetry();
    void this.#connect();
  }

  /**
   * Sends a request and resolves once the server says ok. By then every
   * event it caused has arrived, so the state is already up to date.
   */
  request(request: Request): Promise<void> {
    const socket = this.#socket;
    if (!socket || socket.readyState !== OPEN || this.#status.state !== "open") {
      return Promise.reject(new RequestError("disconnected", "Not connected to the room"));
    }
    const req_id = this.#nextReqId++;
    return new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.#pending.delete(req_id);
        reject(new RequestError("timeout", "The server did not answer in time"));
      }, this.#options.requestTimeoutMs ?? 10_000);
      this.#pending.set(req_id, { resolve, reject, timer });
      socket.send(JSON.stringify({ ...request, req_id }));
    });
  }

  async #connect(): Promise<void> {
    let token: string;
    try {
      token = this.#renewedSession ? await this.#options.renewToken() : await this.#options.getToken();
    } catch {
      // No session (offline, or the server is down): try again later.
      this.#scheduleRetry("dropped", backoffDelay(this.#attempt, this.#options.random));
      return;
    }
    if (this.#stopped) return;

    const { wsBase, inviteCode, inviteKey, createSocket } = this.#options;
    const params = new URLSearchParams({ token, v: String(PROTOCOL_VERSION) });
    if (inviteKey) params.set("key", inviteKey);
    const url = `${wsBase}/ws/${encodeURIComponent(inviteCode)}?${params}`;

    const socket = createSocket ? createSocket(url) : (new WebSocket(url) as unknown as SocketLike);
    this.#socket = socket;
    this.#lastSeq = 0;
    socket.onmessage = (message) => {
      if (this.#socket === socket) this.#onMessage(message.data);
    };
    socket.onclose = (close) => {
      if (this.#socket === socket) this.#onClose(close.code, close.reason);
    };
    socket.onerror = () => {
      // A close event always follows; it decides what to do.
    };
  }

  #onMessage(data: unknown): void {
    let envelope: Envelope;
    try {
      envelope = JSON.parse(String(data)) as Envelope;
    } catch {
      return;
    }

    const gap = this.#lastSeq !== 0 && envelope.seq !== this.#lastSeq + 1;
    this.#lastSeq = envelope.seq;

    if (this.#status.state !== "open") {
      // The server speaks first (welcome or knocking): we're in.
      this.#attempt = 0;
      this.#renewedSession = false;
      this.#setStatus({ state: "open" });
    }

    if (envelope.kind === "event") {
      this.#options.onEvent(envelope.event);
    } else if (envelope.req_id !== null) {
      const pending = this.#pending.get(envelope.req_id);
      if (pending) {
        this.#pending.delete(envelope.req_id);
        clearTimeout(pending.timer);
        if (envelope.ok) pending.resolve();
        else pending.reject(new RequestError(envelope.error?.code ?? "bad_message", envelope.error?.message ?? "Refused"));
      }
    }

    // A missed message means our state may be wrong: ask for the whole room again.
    if (gap) this.request({ type: "resync" }).catch(() => {});
  }

  #onClose(code: number, message: string): void {
    this.#socket = null;
    this.#rejectAll("The connection closed");
    if (this.#stopped) return;

    const { reason, retry } = closePolicy(code);
    switch (retry) {
      case "never":
        this.#stopped = true;
        this.#setStatus({ state: "closed", reason, code, message });
        return;
      case "now":
        this.#scheduleRetry(reason, 0);
        return;
      case "later":
        this.#scheduleRetry(reason, RATE_LIMIT_WAIT_MS);
        return;
      case "new_session":
        if (this.#renewedSession) {
          // A brand-new session was refused too: don't loop.
          this.#stopped = true;
          this.#setStatus({ state: "closed", reason, code, message });
          return;
        }
        this.#renewedSession = true;
        this.#scheduleRetry(reason, 0);
        return;
      case "backoff":
        this.#scheduleRetry(reason, backoffDelay(this.#attempt, this.#options.random));
        return;
    }
  }

  #scheduleRetry(reason: CloseReason, delay: number): void {
    if (this.#stopped) return;
    this.#attempt += 1;
    this.#setStatus({ state: "reconnecting", attempt: this.#attempt, reason });
    this.#clearRetry();
    this.#retryTimer = setTimeout(() => {
      this.#retryTimer = null;
      void this.#connect();
    }, delay);
  }

  #clearRetry(): void {
    if (this.#retryTimer) clearTimeout(this.#retryTimer);
    this.#retryTimer = null;
  }

  #rejectAll(message: string): void {
    for (const pending of this.#pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(new RequestError("disconnected", message));
    }
    this.#pending.clear();
  }

  #setStatus(status: ConnectionStatus): void {
    this.#status = status;
    this.#options.onStatus(status);
  }
}
