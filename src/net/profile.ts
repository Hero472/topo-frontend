import { createRequest } from "./api";
import type { ProfileStats, RivalOrder, RivalsPage } from "./bindings";

/**
 * What you see about your own games (`/api/profile`), with the login cookie of `auth.ts`.
 * Fails with 401 for a guest.
 */
export function createProfileApi(baseUrl?: string, fetchImpl?: typeof fetch) {
  const request = createRequest(baseUrl, fetchImpl);
  return {
    /** `timeZone` says when your days end, like `America/Santiago`. */
    stats: (timeZone: string) => request<ProfileStats>("GET", `/api/profile/stats?${new URLSearchParams({ tz: timeZone })}`),
    /** The players with an account you have played, by pages from 0. */
    rivals: (sort: RivalOrder, page: number) =>
      request<RivalsPage>("GET", `/api/profile/rivals?${new URLSearchParams({ sort, page: String(page) })}`),
  };
}

export type ProfileApi = ReturnType<typeof createProfileApi>;
