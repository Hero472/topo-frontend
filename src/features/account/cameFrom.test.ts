import { expect, it } from "vitest";
import { comingFrom } from "./cameFrom";

const at = (pathname: string, hash = "", state: unknown = null) => ({ pathname, hash, state, search: "", key: "k" }) as never;

it("goes back to the page before the account pages, with its invite key", () => {
  const invite = comingFrom(at("/join/xk7m2p", "#k=abc"));
  expect(invite).toEqual({ from: "/join/xk7m2p#k=abc" });
  expect(comingFrom(at("/login", "", invite))).toEqual(invite);
  expect(comingFrom(at("/profile"))).toEqual({ from: undefined });
});
