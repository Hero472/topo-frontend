import { ApiError, loadSession, type AuthApi, type Registration, type User } from "../../net";

export type AccountState =
  | { status: "loading" }
  | { status: "guest" }
  | { status: "user"; user: User }
  /** No accounts right now, or no connection: everyone can still play as a guest. */
  | { status: "unavailable" };

/**
 * Who is logged in, and everything that changes it. Each change also starts a new session to play
 * with (`restartPlayer`), since the server ties it to the login.
 */
export function createAccountStore(auth: AuthApi, restartPlayer: () => Promise<void>) {
  let state: AccountState = { status: "loading" };
  let loading: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  function set(next: AccountState): void {
    state = next;
    listeners.forEach((listener) => listener());
  }

  /** The login itself worked, so a failure here is not its failure: the next game gets a session. */
  const restart = () => restartPlayer().catch(() => {});

  async function become(next: AccountState): Promise<void> {
    set(next);
    await restart();
  }

  /** Runs `call`, which ends the login. If it had ended already, that is fine too. */
  async function end(call: () => Promise<void>): Promise<void> {
    try {
      await call();
    } catch (error) {
      if (!(error instanceof ApiError) || !error.isUnauthorized) throw error;
    }
    await become({ status: "guest" });
  }

  async function ask(): Promise<void> {
    const before = state;
    let next: AccountState;
    try {
      next = { status: "user", user: await auth.me() };
    } catch (error) {
      next = { status: error instanceof ApiError && error.isUnauthorized ? "guest" : "unavailable" };
    }
    if (state !== before) return; // Logged in or out while we asked.
    set(next);
    if (next.status === "unavailable") return;

    // Back from Google, or logged in or out in another tab: the saved session is someone else's.
    const session = loadSession();
    if (!session) return;
    const right = next.status === "user" ? session.player_id === next.user.id : !session.account;
    if (!right) await restart();
  }

  return {
    get: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },

    /** Asks the server who is logged in. Calls made at the same time share one request. */
    load: (): Promise<void> => {
      loading ??= ask().finally(() => {
        loading = null;
      });
      return loading;
    },

    login: async (login: string, password: string) => become({ status: "user", user: await auth.login(login, password) }),
    register: async (form: Registration) => become({ status: "user", user: await auth.register(form) }),
    logout: () => end(auth.logout),
    logoutEverywhere: () => end(auth.logoutEverywhere),
    deleteAccount: async (password?: string) => {
      await auth.deleteAccount(password);
      await become({ status: "guest" });
    },
    changePassword: async (current: string, next: string) =>
      become({ status: "user", user: await auth.changePassword(current, next) }),
    /** Also the name they play under, unless they chose another. */
    changeUsername: async (username: string) => become({ status: "user", user: await auth.changeUsername(username) }),
  };
}
