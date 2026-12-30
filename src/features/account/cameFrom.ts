import type { Location } from "react-router-dom";
import { paths } from "../../app/paths";

/** What links to the account pages carry, to go back afterwards to where someone was. */
export interface CameFrom {
  from?: string;
}

const accountPages: string[] = [
  paths.profile,
  paths.login,
  paths.register,
  paths.verifyEmail,
  paths.forgotPassword,
  paths.resetPassword,
];

/** The state for a link from this page. Between account pages, the first one before them stays. */
export function comingFrom(location: Location): CameFrom {
  if (accountPages.includes(location.pathname)) return { from: whereFrom(location) };
  return { from: location.pathname + location.search + location.hash };
}

export function whereFrom(location: Location): string | undefined {
  return (location.state as CameFrom | null)?.from;
}
