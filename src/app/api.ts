import { createApi, createAuthApi, createProfileApi } from "../net";

/** The one HTTP client the app uses (same origin, or VITE_API_URL). */
export const api = createApi();

/** The same for accounts. */
export const auth = createAuthApi();

/** The same for your statistics. */
export const profile = createProfileApi();
