/** Every URL the app links to, in one place. */
export const paths = {
  home: "/",
  learn: "/learn",
  profile: "/profile",
  login: "/login",
  register: "/register",
  /** Links in emails open these two, with `?token=…`. */
  verifyEmail: "/verify-email",
  resetPassword: "/reset-password",
  forgotPassword: "/forgot-password",
  lesson: (id: string) => `/learn/${id}`,
  /** Inside a room (the waiting screen, later the table). */
  table: (code: string, key?: string) => withKey(`/table/${encodeURIComponent(code)}`, key),
  /** The invite link others open: a preview before joining. */
  invite: (code: string, key?: string) => withKey(`/join/${encodeURIComponent(code)}`, key),
};

function withKey(path: string, key?: string): string {
  return key ? `${path}#k=${encodeURIComponent(key)}` : path;
}

/** The invite key from a URL's hash (`#k=...`), if there is one. */
export function keyFromHash(hash: string): string | undefined {
  const key = new URLSearchParams(hash.replace(/^#/, "")).get("k");
  return key || undefined;
}

/** Codes ignore case, spaces and dashes: "XK7 M2P" is "xk7m2p". */
export function normalizeCode(text: string): string {
  return text.replace(/[\s-]/g, "").toLowerCase();
}

/**
 * What the player typed or pasted in "join with code": a bare code, or a
 * whole invite link (`https://.../join/xk7m2p#k=...`). Null if it is neither.
 */
export function parseInvite(text: string): { code: string; key?: string } | null {
  const trimmed = text.trim();
  const link = /\/join\/([^/?#]+)/.exec(trimmed);
  const raw = link ? decodeURIComponent(link[1]) : trimmed;
  const code = normalizeCode(raw);
  if (!/^[a-z0-9]{3,16}$/.test(code)) return null;
  const hashAt = trimmed.indexOf("#");
  const key = link && hashAt >= 0 ? keyFromHash(trimmed.slice(hashAt)) : undefined;
  return key ? { code, key } : { code };
}
