import type { PlayerId } from "./bindings";
import { createRequest } from "./api";
import { apiBase } from "./config";

/** Whoever is logged in, as they see themselves. */
export interface User {
  /** Also the `player_id` they play with. */
  id: PlayerId;
  /** Null until someone who came with Google picks one. */
  username: string | null;
  email: string | null;
  email_verified: boolean;
  /** False for someone who only logs in with Google. */
  has_password: boolean;
  /** What they must do before changing their username or password: `email_not_verified`, or null. */
  next_step: string | null;
  /** Connected to log in with, such as `google`. Left out while the server has none. */
  providers?: string[];
}

export interface Registration {
  username: string;
  email: string;
  password: string;
}

interface LoggedIn {
  status: "logged_in";
  user: User;
}

const GOOGLE = "/api/auth/providers/google";

/**
 * Accounts (`/api/auth`). The login is a cookie the page can't read, so the backend has to be on
 * the page's own origin. Errors are `ApiError`s with a `code`.
 *
 * After a login or logout the game needs a new session too: use the functions in
 * `features/account`, which see to it.
 */
export function createAuthApi(baseUrl: string = apiBase(), fetchImpl?: typeof fetch) {
  const request = createRequest(baseUrl, fetchImpl);
  const post = <T = void>(path: string, body: object = {}) => request<T>("POST", path, { body });

  return {
    /** Fails with 401 for a guest. */
    me: () => request<User>("GET", "/api/auth/me"),
    register: async (form: Registration) => (await post<LoggedIn>("/api/auth/register", form)).user,
    /** `login` is the username or the email. */
    login: async (login: string, password: string) => (await post<LoggedIn>("/api/auth/login", { login, password })).user,
    logout: () => post("/api/auth/logout"),
    logoutEverywhere: () => post("/api/auth/logout-everywhere"),
    changeUsername: (username: string) => request<User>("PUT", "/api/auth/username", { body: { username } }),
    /** Logs out every other device. */
    changePassword: async (current: string, next: string) =>
      (await request<LoggedIn>("PUT", "/api/auth/password", { body: { current_password: current, new_password: next } })).user,
    /** For good. Without a password (Google only), they must have logged in just now. */
    deleteAccount: (password?: string) => post("/api/auth/delete", { password }),

    /** The six digits in the email. */
    verifyCode: (code: string) => post("/api/auth/verify/code", { code }),
    /** The link in the email, which also works without being logged in. */
    verifyLink: (token: string, password: string) => post("/api/auth/verify", { token, password }),
    resendCode: () => post("/api/auth/verify/resend"),
    /** Succeeds whether or not anyone has that email. */
    forgotPassword: (email: string) => post("/api/auth/password/forgot", { email }),
    /** Then they log in with it. */
    resetPassword: (token: string, next: string) => post("/api/auth/password/reset", { token, new_password: next }),

    /** Who else you can log in with, such as `google`. Fails with 404 if nobody. */
    providers: () => request<string[]>("GET", "/api/auth/providers"),
    /** For a normal link: it goes to Google and comes back to `/profile#status=…`. */
    googleLoginUrl: `${baseUrl}${GOOGLE}/login`,
    /** The address to open. Only with a verified email. */
    connectGoogle: async (password?: string) => (await post<{ url: string }>(`${GOOGLE}/connect`, { password })).url,
    disconnectGoogle: (password?: string) => post(`${GOOGLE}/disconnect`, { password }),
  };
}

export type AuthApi = ReturnType<typeof createAuthApi>;
