import { useSyncExternalStore } from "react";
import { ensureSession, loadSession, restartSession, savedName, setPlayerName, type TopoApi } from "../../net";

export const NAME_MIN = 2;
export const NAME_MAX = 20;

export type NameProblem = "too_short" | "too_long";

/** What is wrong with a name before asking the server, if anything. */
export function checkName(name: string): NameProblem | null {
  const trimmed = name.trim();
  if (trimmed.length < NAME_MIN) return "too_short";
  if (trimmed.length > NAME_MAX) return "too_long";
  return null;
}

// The name shown everywhere (menu, sidebar): one value, so a rename shows at once.
let current: string | null = loadSession()?.name ?? savedName();
const listeners = new Set<() => void>();

function publish(name: string): void {
  current = name;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getName = () => current;

/** The player's name, or null until the first session arrives. */
export function usePlayerName(): string | null {
  return useSyncExternalStore(subscribe, getName, getName);
}

/** Makes sure there is a session, so a first-time player sees their guest name. */
export async function loadPlayerName(api: TopoApi): Promise<void> {
  const session = await ensureSession(api);
  publish(session.name);
}

/** Plays as whoever is logged in now, or as a guest: after every login and logout. */
export async function restartPlayer(api: TopoApi): Promise<void> {
  const session = await restartSession(api);
  publish(session.name);
}

/** Renames the player on the server (in every room they are in) and here. */
export async function renamePlayer(api: TopoApi, name: string): Promise<string> {
  const session = await setPlayerName(api, name.trim());
  publish(session.name);
  return session.name;
}
