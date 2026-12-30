import { readSetting, writeSetting } from "../shared/lib/storage";
import { ApiError, type Session, type TopoApi } from "./api";

const SESSION_KEY = "topo.session";
const NAME_KEY = "topo.name";

/** The session saved on this device, if any. */
export function loadSession(): Session | null {
  const raw = readSetting(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (typeof parsed.token === "string" && typeof parsed.player_id === "string" && typeof parsed.name === "string") {
      // Saved before there were accounts: a guest.
      return { ...parsed, account: parsed.account === true } as Session;
    }
  } catch {
    // Corrupt: treated as no session.
  }
  return null;
}

function saveSession(session: Session): void {
  writeSetting(SESSION_KEY, JSON.stringify(session));
  // An account keeps its own name; this device only remembers the guest's.
  if (!session.account) writeSetting(NAME_KEY, session.name);
}

/** The name the player chose as a guest; kept apart from the session so it survives a server restart. */
export function savedName(): string | null {
  return readSetting(NAME_KEY);
}

let pending: Promise<Session> | null = null;

/**
 * The saved session, or a new one under the saved name. Calls made at the
 * same time share one request, so the app never ends up with two sessions.
 */
export function ensureSession(api: TopoApi): Promise<Session> {
  const saved = loadSession();
  if (saved) return Promise.resolve(saved);
  return newSession(api);
}

/** Drops the saved token (the server forgot it) and gets a new one, keeping the name. */
export function renewSession(api: TopoApi): Promise<Session> {
  writeSetting(SESSION_KEY, "");
  return newSession(api);
}

/**
 * A new session after logging in or out: the server gives it to the account, or to a guest.
 * One that was already on its way may belong to who you were before, so it is not used.
 */
export function restartSession(api: TopoApi): Promise<Session> {
  pending = null;
  return renewSession(api);
}

function newSession(api: TopoApi): Promise<Session> {
  if (pending) return pending;
  const request: Promise<Session> = api
    .createSession(savedName() ?? undefined)
    .catch((error: unknown) => {
      // A saved name the server no longer accepts: let it pick one.
      if (error instanceof ApiError && error.status === 400) return api.createSession();
      throw error;
    })
    .then((session) => {
      // Someone logged in or out meanwhile: theirs is the one that counts.
      if (pending !== request) return pending ?? loadSession() ?? session;
      saveSession(session);
      return session;
    })
    .finally(() => {
      if (pending === request) pending = null;
    });
  pending = request;
  return request;
}

/**
 * Runs `call` with the session's token. If the server no longer knows the
 * token (it restarted), gets a new session and tries once more.
 */
export async function withSession<T>(api: TopoApi, call: (token: string) => Promise<T>): Promise<T> {
  const session = await ensureSession(api);
  try {
    return await call(session.token);
  } catch (error) {
    if (!(error instanceof ApiError) || !error.isUnauthorized) throw error;
    const renewed = await renewSession(api);
    return call(renewed.token);
  }
}

/** Sets the player's name: renames the session, or starts one under that name. */
export async function setPlayerName(api: TopoApi, name: string): Promise<Session> {
  const session = loadSession();
  if (session) {
    try {
      const renamed = await api.renameSession(session.token, name);
      const updated = { ...session, name: renamed.name };
      saveSession(updated);
      return updated;
    } catch (error) {
      if (!(error instanceof ApiError) || !error.isUnauthorized) throw error;
    }
  }
  if (session?.account) {
    // The server ignores the name in the request for an account, so rename the new session.
    const renewed = await renewSession(api);
    const updated = { ...renewed, name: (await api.renameSession(renewed.token, name)).name };
    saveSession(updated);
    return updated;
  }
  writeSetting(NAME_KEY, name);
  return renewSession(api);
}
