import type { TranslationKeys } from "../../shared/i18n";

/** How a visit to Google ended, from the `#status=…` it comes back to `/profile` with. */
export type GoogleResult = { status: "registered" | "logged_in" | "connected" } | { status: "error"; code: string };

export function googleResult(hash: string): GoogleResult | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const status = params.get("status");
  if (status === "registered" || status === "logged_in" || status === "connected") return { status };
  return status === "error" ? { status, code: params.get("code") ?? "" } : null;
}

const errors: Record<string, TranslationKeys> = {
  account_exists: "account.google.exists",
  provider_in_use: "account.google.inUse",
  provider_rejected: "account.google.cancelled",
  too_many_attempts: "account.errors.tooMany",
  blocked: "account.errors.blocked",
};

export function googleError(code: string): TranslationKeys {
  return errors[code] ?? "account.google.failed";
}

/**
 * Google's own address for the login only works without `www`, and only in the browser (and on the
 * site) that started it. So whoever is on `www` starts on the other one.
 */
export function googleLoginAddress(url: string, host: string): string {
  return host === "www.playtopo.cl" && url.startsWith("/") ? `https://playtopo.cl${url}` : url;
}

const KEY = "topo.afterGoogle";

/** Where someone was before leaving for Google. Only this tab remembers it. */
export const afterGoogle = {
  save(from: string | undefined): void {
    try {
      sessionStorage.setItem(KEY, from ?? "");
    } catch {
      // Not saved: they stay at their profile.
    }
  },
  /** Only a page of ours. */
  get(): string | undefined {
    try {
      const from = sessionStorage.getItem(KEY);
      return from && /^\/(?![/\\])/.test(from) ? from : undefined;
    } catch {
      return undefined;
    }
  },
};
