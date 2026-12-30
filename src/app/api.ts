import { createApi, createAuthApi } from "../net";

/** The one HTTP client the app uses (same origin, or VITE_API_URL). */
export const api = createApi();

/** The same for accounts. */
export const auth = createAuthApi();
