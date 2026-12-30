import { useState } from "react";
import { ApiError } from "../../net";
import type { TranslationKeys } from "../../shared/i18n";
import { account } from "./account";
import { accountError } from "./accountErrors";

/** Sends a form once at a time, and keeps what went wrong as a text to show. */
export function useSubmit(special?: Record<string, TranslationKeys>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<TranslationKeys | null>(null);

  /** Whether it worked. */
  const submit = async (send: () => Promise<unknown>): Promise<boolean> => {
    if (busy) return false;
    setBusy(true);
    setError(null);
    try {
      await send();
      return true;
    } catch (failure) {
      setError(accountError(failure, special));
      // Logged out from another device, for example: find out, so the page shows it.
      if (failure instanceof ApiError && failure.isUnauthorized && account.get().status === "user") void account.load();
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, setError, submit };
}
