import type { Envelope, ServerEvent } from "../bindings";
import serverMessages from "./server-messages.json";

/** The backend's wire examples (see scripts/sync-protocol.mjs), by name. */
const examples = serverMessages as unknown as Array<{ example: string; json: Envelope }>;

export function envelope(name: string): Envelope {
  const found = examples.find((e) => e.example === name);
  if (!found) throw new Error(`No wire example named "${name}"`);
  return found.json;
}

export function event(name: string): ServerEvent {
  const env = envelope(name);
  if (env.kind !== "event") throw new Error(`"${name}" is not an event`);
  return env.event;
}

export const allExamples = examples;
