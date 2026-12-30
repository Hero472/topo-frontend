import { useEffect, useSyncExternalStore } from "react";
import { api, auth } from "../../app/api";
import { restartPlayer } from "../player/playerName";
import { createAccountStore, type AccountState } from "./accountStore";

/** The one account store the app uses. */
export const account = createAccountStore(auth, () => restartPlayer(api));

/** Who is logged in. The first component to ask makes the request. */
export function useAccount(): AccountState {
  const state = useSyncExternalStore(account.subscribe, account.get, account.get);
  useEffect(() => {
    if (account.get().status === "loading") void account.load();
  }, []);
  return state;
}
