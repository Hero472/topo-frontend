import type { InvitePreview, PlayerId, PublicRoom, RoomSettings } from "./bindings";
import { apiBase } from "./config";

/** Who this device plays as. `token` is secret; `player_id` is public. */
export interface Session {
  token: string;
  player_id: PlayerId;
  name: string;
  /** Whether you play as your account, and not as a guest. */
  account: boolean;
}

export interface CreatedRoom {
  game_id: string;
  invite_code: string;
}

export interface QuickMatch {
  invite_code: string;
  /** True when no room matched and a new one was opened for you to wait in. */
  created: boolean;
}

/** How busy the server is: public rooms, waiting or playing, and every open socket. */
export interface ServerHealth {
  rooms: number;
  connections: number;
}

/** Fields left out keep the server's defaults. */
export type SettingsInput = Partial<RoomSettings>;

/** An HTTP call the server refused. `status` is the HTTP status (0: network). */
export class ApiError extends Error {
  readonly status: number;
  /** Why, in a word that never changes. Only the account routes (auth.ts) send one. */
  readonly code: string | null;

  constructor(status: number, message: string, code: string | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }

  /** The token is unknown, usually because the server restarted. */
  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

interface RequestOptions {
  body?: unknown;
  token?: string;
}

/** Sends JSON and reads JSON; anything but a success is an `ApiError`. */
export function createRequest(baseUrl: string = apiBase(), fetchImpl: typeof fetch = (...args) => fetch(...args)) {
  return async function request<T>(method: string, path: string, { body, token }: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;

    let response: Response;
    try {
      response = await fetchImpl(baseUrl + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      throw new ApiError(0, error instanceof Error ? error.message : "Network error");
    }

    const text = await response.text();
    const data: unknown = text ? safeJson(text) : null;
    if (!response.ok) throw new ApiError(response.status, errorMessage(data, text, response.status), textField(data, "code"));
    return data as T;
  };
}

/**
 * The REST half of protocol v1. Every function is a single request;
 * token handling lives in `session.ts`, and accounts in `auth.ts`.
 */
export function createApi(baseUrl?: string, fetchImpl?: typeof fetch) {
  const request = createRequest(baseUrl, fetchImpl);

  return {
    /** A new session; without a name the server picks one like `guest-k3m9p`. */
    createSession: (name?: string) =>
      request<Session>("POST", "/api/session", { body: name ? { name } : {} }),

    /** Renames you at once, in every room you are in. 2–20 characters. */
    renameSession: (token: string, name: string) =>
      request<{ name: string }>("PUT", "/api/session/name", { token, body: { name } }),

    /** Opens a room you then connect to with its invite code. */
    createRoom: (token: string, settings: SettingsInput = {}) =>
      request<CreatedRoom>("POST", "/api/games", { token, body: { settings } }),

    /** What joining a room would look like right now. 404 if no open room has that code. */
    previewInvite: (code: string, key?: string, token?: string) =>
      request<InvitePreview>("GET", `/api/games/${encodeURIComponent(code)}${key ? `?key=${encodeURIComponent(key)}` : ""}`, { token }),

    /** Public rooms waiting for a second player, newest first. */
    listRooms: () => request<PublicRoom[]>("GET", "/api/rooms"),

    /** How busy the server is. Fails if something other than the server answers, such as a host that serves the page for any address. */
    health: async (): Promise<ServerHealth> => {
      const data = await request<Partial<ServerHealth> | null>("GET", "/health");
      if (typeof data?.rooms !== "number" || typeof data.connections !== "number") throw new ApiError(0, "Not the server's health");
      return { rooms: data.rooms, connections: data.connections };
    },

    /** The longest-waiting public room with these settings, or a new one. */
    quickMatch: (token: string, settings: SettingsInput = {}) =>
      request<QuickMatch>("POST", "/api/quick-match", { token, body: { settings } }),
  };
}

export type TopoApi = ReturnType<typeof createApi>;

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function errorMessage(data: unknown, text: string, status: number): string {
  return textField(data, "error") ?? textField(data, "message") ?? (text.trim() || `HTTP ${status}`);
}

function textField(data: unknown, field: string): string | null {
  const value = data && typeof data === "object" ? (data as Record<string, unknown>)[field] : null;
  return typeof value === "string" ? value : null;
}
