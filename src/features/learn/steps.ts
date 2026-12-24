import { boardOf, KING, type Card, type GameView, type ServerEvent } from "../../net";
import type { TranslationKeys } from "../../shared/i18n";
import { pileOf, sourceOf } from "../game/play/stackIds";
import { legalMoves, sourceCard } from "../game/rules/moves";
import type { Step } from "./lessons";
import { YOU } from "./practice";

/** Why a move isn't the one asked for. `card` and `below` fill in the text. */
export interface Refusal {
  say: TranslationKeys;
  card?: string;
  below?: string;
}

const faces: Record<number, string> = { 1: "A", 11: "J", 12: "Q", 13: "K" };
const face = (value: number) => faces[value] ?? String(value);

/** Your card at `index` in a pile, if it can be taken from there. */
function cardAt(game: GameView, stackId: string, index: number): Card | null {
  const board = boardOf(game, YOU);
  const source = sourceOf(stackId, index);
  return board && source ? sourceCard(board, source) : null;
}

/** The card at `index` is the one this step asks for. */
export function isStepCard(step: Step | undefined, game: GameView, stackId: string, index: number): boolean {
  return (step?.do === "play" || step?.do === "try") && step.from === stackId && cardAt(game, stackId, index)?.value === step.value;
}

/** What the step points at: a card (`index`), or a whole pile (`null`). The draw pile and a card's legal targets light up by themselves. */
export function isCued(step: Step | undefined, game: GameView, stackId: string, index: number | null): boolean {
  if (!step) return false;
  if (index !== null) return stackId === "hand" && step.do === "look" ? step.show.includes("hand") : isStepCard(step, game, stackId, index);
  if (step.do === "look") return step.show.includes(stackId);
  return step.do === "tap" && step.pile === stackId;
}

/** What to say when another card was tried. `mustDraw`: your turn still waits for its draw. */
export function whyNot(step: Step, game: GameView, stackId: string, index: number, mustDraw = false): Refusal | null {
  if (step.do === "draw" || (step.do === "win" && mustDraw)) return { say: "learn.no.draw" };
  if (step.do !== "play" && step.do !== "try" && step.do !== "win") return null;
  const card = cardAt(game, stackId, index);
  const board = boardOf(game, YOU);
  const source = sourceOf(stackId, index);
  if (!card || !board || !source) return null;
  // Storing a card: any would do by the rules, so it's only a matter of which.
  if (step.do === "play" && step.to.startsWith("side-")) return { say: "learn.no.glow" };
  if (legalMoves(game, board, source).some((move) => move.target.to === "scale")) return { say: "learn.no.glow" };
  if (card.value === KING) return { say: "learn.no.king" };
  return { say: "learn.no.needs", card: face(card.value), below: face(card.value - 1) };
}

/** Whether what just happened at the table is what the step asked for. */
export function completes(step: Step | undefined, event: ServerEvent): boolean {
  if (event.type === "turn") return step?.do === "watch" && event.seat === YOU;
  if (event.type === "game_over") return step?.do === "win" && event.result.winner === YOU;
  if (event.type !== "card_moved" || !step) return false;
  const from = pileOf(event.from, YOU);
  const to = pileOf(event.to, YOU);
  if (step.do === "draw") return from === "draw" && to === "hand";
  return step.do === "play" && from === step.from && to === step.to;
}
