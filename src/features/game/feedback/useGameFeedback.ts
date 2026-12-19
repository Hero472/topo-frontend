import { useEffect } from "react";
import { useRoomEvent } from "../../../net";
import { feedback, unlockAudio } from "./feedback";

/** Lets the opponent's last card land before your turn is announced, in ms. */
const TURN_DELAY_MS = 750;
/** A finished scale rings as its last card lands, in ms. */
const COMPLETED_DELAY_MS = 280;
/** The seconds of your turn that tick. */
const HURRY_FROM = 5;

/** Gets sound ready at the first tap. Used from the lobby on, so the game starts with it. */
export function useAudioUnlock(): void {
  useEffect(() => {
    // Safari accepts the end of a touch, not its start.
    const events = ["pointerup", "click", "keydown"] as const;
    for (const name of events) globalThis.addEventListener(name, unlockAudio);
    return () => {
      for (const name of events) globalThis.removeEventListener(name, unlockAudio);
    };
  }, []);
}

/** Announces your turn, its last seconds, a finished scale and the end of the game. */
export function useGameFeedback(you: number | null, yourTurn: boolean, msLeft: number): void {
  useEffect(() => {
    if (!yourTurn) return;
    const timer = setTimeout(() => feedback("yourTurn"), TURN_DELAY_MS);
    return () => clearTimeout(timer);
  }, [yourTurn]);

  const seconds = Math.ceil(msLeft / 1000);
  useEffect(() => {
    if (yourTurn && seconds >= 1 && seconds <= HURRY_FROM) feedback("hurry");
  }, [yourTurn, seconds]);

  useRoomEvent((event) => {
    if (event.type === "scale_completed") setTimeout(() => feedback("completed"), COMPLETED_DELAY_MS);
    if (event.type === "game_over" && you !== null && event.result.winner !== null) {
      feedback(event.result.winner === you ? "win" : "lose");
    }
  });
}
