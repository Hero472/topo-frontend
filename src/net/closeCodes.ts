/** Why a room socket closed, in words the UI can translate. */
export type CloseReason =
  | "left" // 1000: you left
  | "rate_limited" // 1008: too many messages
  | "fell_behind" // 1013: the socket fell behind
  | "session_expired" // 4001: unknown session
  | "room_closed" // 4002: the room doesn't exist or closed
  | "other_tab" // 4003: opened in another tab
  | "wrong_version" // 4004: protocol version mismatch
  | "room_full" // 4005
  | "removed" // 4006: the host said no, or removed you
  | "needs_invite" // 4007: private room, nobody to let you in
  | "dropped"; // anything else: the connection was lost

/**
 * What to do after a close:
 * - `now`: reconnect at once (a fresh welcome follows)
 * - `backoff`: reconnect, waiting longer after each failure
 * - `later`: wait a few seconds, then reconnect
 * - `new_session`: get a new session, then reconnect
 * - `never`: stay closed and tell the player why
 */
export type RetryPolicy = "now" | "backoff" | "later" | "new_session" | "never";

export interface ClosePolicy {
  reason: CloseReason;
  retry: RetryPolicy;
}

const policies: Record<number, ClosePolicy> = {
  1000: { reason: "left", retry: "never" },
  1008: { reason: "rate_limited", retry: "later" },
  1013: { reason: "fell_behind", retry: "now" },
  4001: { reason: "session_expired", retry: "new_session" },
  4002: { reason: "room_closed", retry: "never" },
  4003: { reason: "other_tab", retry: "never" },
  4004: { reason: "wrong_version", retry: "never" },
  4005: { reason: "room_full", retry: "never" },
  4006: { reason: "removed", retry: "never" },
  4007: { reason: "needs_invite", retry: "never" },
};

export function closePolicy(code: number): ClosePolicy {
  return policies[code] ?? { reason: "dropped", retry: "backoff" };
}

/** Wait before reconnect attempt `attempt` (0-based): 0.5 s doubling to 10 s, with jitter. */
export function backoffDelay(attempt: number, random: () => number = Math.random): number {
  const base = Math.min(10_000, 500 * 2 ** attempt);
  return Math.round(base * (0.5 + random() * 0.5));
}
