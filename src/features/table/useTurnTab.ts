import { useEffect, useState } from "react";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { ICON, turnTab } from "./turnTab";

const hidden = () => document.visibilityState === "hidden";

/** Says in the browser tab that it is your turn, so it isn't missed from another tab. */
export function useTurnTab(yourTurn: boolean): void {
  const [away, setAway] = useState(hidden);
  useEffect(() => {
    const update = () => setAway(hidden());
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const { title, icon } = turnTab(yourTurn, away);
  usePageTitle(title);

  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>("link[rel=icon]");
    if (!link) return;
    link.href = icon;
    return () => {
      link.href = ICON;
    };
  }, [icon]);
}
