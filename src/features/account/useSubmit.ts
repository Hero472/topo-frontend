import { useState } from "react";
import type { TranslationKeys } from "../../shared/i18n";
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
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, setError, submit };
}
