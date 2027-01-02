import { useEffect, useState } from "react";
import { ApiError } from "../../../net";
import { account } from "../account";

export type Loaded<T> = { status: "loading" } | { status: "failed" } | { status: "ready"; data: T };

/** Asks the server when the component appears, and again with `retry`. `load` must not change between renders. */
export function useLoad<T>(load: () => Promise<T>): [Loaded<T>, () => void] {
  const [state, setState] = useState<Loaded<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let wanted = true;
    load().then(
      (data) => wanted && setState({ status: "ready", data }),
      (error: unknown) => {
        if (!wanted) return;
        setState({ status: "failed" });
        // The login has ended: the page becomes a guest's.
        if (error instanceof ApiError && error.isUnauthorized) void account.load();
      },
    );
    return () => {
      wanted = false;
    };
  }, [load, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };
  return [state, retry];
}
