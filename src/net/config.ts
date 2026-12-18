/**
 * Where the backend is. Both default to this page's own origin, which the
 * Vite dev server and the Cloudflare worker proxy to the backend.
 * Set VITE_API_URL (and VITE_WS_URL if the socket lives elsewhere) to override.
 */
export function apiBase(): string {
  return trimSlash(import.meta.env.VITE_API_URL ?? "");
}

export function wsBase(): string {
  const configured = import.meta.env.VITE_WS_URL || import.meta.env.VITE_API_URL;
  if (configured) return trimSlash(configured.replace(/^http/, "ws"));
  const { protocol, host } = window.location;
  return `${protocol === "https:" ? "wss" : "ws"}://${host}`;
}

/** Protocol version this client speaks (`v` on the socket URL). */
export const PROTOCOL_VERSION = 1;

function trimSlash(url: string): string {
  return url.replace(/\/+$/, "");
}
