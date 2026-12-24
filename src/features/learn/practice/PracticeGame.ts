import {
  ACE,
  KING,
  MAX_SCALES,
  scaleAccepts,
  SCALE_LENGTH,
  SIDE_STACKS,
  type Action,
  type BoardView,
  type Card,
  type CardView,
  type DealerView,
  type ErrorCode,
  type GameResult,
  type GameView,
  type PersonalPileView,
  type Score,
  type ServerEvent,
  type TurnEnd,
  type Zone,
} from "../../../net";
import { cardId, mixedDeck, shuffled } from "./cards";

/** You always sit here in a practice game. */
export const YOU = 0;
export const OPPONENT = 1;

const HAND_SIZE = 5;
const PERSONAL_SIZE = 13;
/** How many backs a pile shows under its top card, as the server sends them. */
const PREVIEW_SIZE = 7;
/** A draw that finds this many cards or fewer shuffles the discard back in first. */
const RECYCLE_AT = 10;
/** Practice has no clock; the protocol still wants an end for each turn. */
export const TURN_SECONDS = 24 * 60 * 60;

export interface BoardSetup {
  hand: Card[];
  /** The top card first. */
  personal: Card[];
  /** Up to four stacks, each with its top card last. */
  side?: Card[][];
}

/** The table a practice game starts from. */
export interface PracticeSetup {
  you: BoardSetup;
  /** What it leaves out is dealt from the rest of the deck. */
  opponent?: Partial<BoardSetup>;
  /** Scales already open, each from its Ace up. */
  scales?: Card[][];
  /** The next cards to be drawn, by either player. The rest of the deck lies under them. */
  draw?: Card[];
  /** Your first turn begins with its draw already done. */
  drawn?: boolean;
}

interface Board {
  hand: Card[];
  /** The top card last, like every pile in here. */
  personal: Card[];
  side: Card[][];
  played: number;
}

/** A move the rules refuse, with the code the server would answer. */
export class Refused extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string) {
    super(message);
    this.name = "Refused";
    this.code = code;
  }
}

/**
 * The rules of the game for a lesson, run in the browser: it does what the
 * backend's `GameState` and `moves.rs` do, and describes each move with the
 * same events. Only the turn clock is left out.
 */
export class PracticeGame {
  readonly #boards: [Board, Board];
  readonly #scales: Array<Card[] | null>;
  #drawPile: Card[];
  #discard: Card[] = [];
  #recycled = 0;
  #turn = YOU;
  #turnNumber = 1;
  #drawn: boolean;
  #result: GameResult | null = null;
  readonly #startedAt = Date.now();
  #endsAt = turnEnd();

  constructor(setup: PracticeSetup) {
    const { you, opponent = {}, scales = [], draw = [] } = setup;
    checkSetup(setup);

    const rest = without(mixedDeck(), [you, opponent].flatMap(cardsOf), scales.flat(), draw);
    const deal = (count: number) => rest.splice(0, count);
    this.#boards = [
      board(you.hand, you.personal, you.side),
      board(opponent.hand ?? deal(HAND_SIZE), opponent.personal ?? deal(PERSONAL_SIZE), opponent.side),
    ];
    this.#scales = Array.from({ length: MAX_SCALES }, (_, i) => (scales[i] ? [...scales[i]] : null));
    this.#drawPile = [...draw, ...rest].reverse();
    this.#drawn = setup.drawn ?? false;
  }

  get turn(): number {
    return this.#turn;
  }

  /** Whether the current turn's draw has happened. */
  get drawn(): boolean {
    return this.#drawn;
  }

  get result(): GameResult | null {
    return this.#result;
  }

  /** Of this one game. */
  get score(): Score {
    const won = (seat: number) => (this.#result?.winner === seat ? 1 : 0);
    return { wins: [won(YOU), won(OPPONENT)], draws: this.#result?.winner === null ? 1 : 0 };
  }

  /** The game as you see it: the opponent's hand face down. */
  view(): GameView {
    return this.#view((seat, card) => (seat === YOU ? card : back(card)));
  }

  /** Plays `action`, and returns the events it caused, in order. Throws `Refused` and changes nothing if it isn't allowed. */
  play(seat: number, action: Action): ServerEvent[] {
    if (this.#result) throw new Refused("wrong_phase", "The game is over");
    if (seat !== this.#turn) throw new Refused("not_your_turn", "It's not your turn");
    if ((action.type === "draw") === this.#drawn) throw new Refused("invalid_move", "You can't do that right now");
    return [...this.#apply(seat, action), ...this.#passIfStuck()];
  }

  #apply(seat: number, action: Action): ServerEvent[] {
    const { hand, personal, side } = this.#boards[seat];
    switch (action.type) {
      case "draw": {
        this.#drawn = true;
        // Always one card, then up to a full hand.
        const events = this.#deal(seat, Math.max(1, HAND_SIZE - hand.length));
        return events.length > 0 ? [...events, this.#dealerUpdated()] : [];
      }
      case "open_scale": {
        const card = existing(hand[action.hand_idx]);
        const scale = this.#freeScale(card);
        hand.splice(action.hand_idx, 1);
        return this.#toScale(seat, { zone: "hand", seat, index: action.hand_idx }, card, scale);
      }
      case "play_hand": {
        const card = existing(hand[action.hand_idx]);
        this.#checkFits(card, action.scale_idx);
        hand.splice(action.hand_idx, 1);
        return this.#toScale(seat, { zone: "hand", seat, index: action.hand_idx }, card, action.scale_idx);
      }
      case "play_personal": {
        const card = existing(personal.at(-1));
        // An Ace opens the first free scale, whichever it was aimed at.
        const scale = card.value === ACE ? this.#freeScale(card) : action.scale_idx;
        this.#checkFits(card, scale);
        personal.pop();
        return this.#toScale(seat, { zone: "personal", seat }, card, scale);
      }
      case "play_side": {
        const card = existing(side[action.stack_idx]?.at(-1));
        this.#checkFits(card, action.scale_idx);
        side[action.stack_idx].pop();
        return this.#toScale(seat, { zone: "side", seat, stack: action.stack_idx }, card, action.scale_idx);
      }
      case "move_to_side": {
        const card = existing(hand[action.hand_idx]);
        const stack = existing(side[action.stack_idx]);
        hand.splice(action.hand_idx, 1);
        stack.push(card);
        const moved = move({ zone: "hand", seat, index: action.hand_idx }, { zone: "side", seat, stack: action.stack_idx }, card);
        const won = hand.length === 0 && personal.length === 0;
        return [moved, won ? this.#end(seat, "cleared") : this.#nextTurn("move")];
      }
      case "move_personal_to_side": {
        const card = personal.at(-1);
        if (card?.value !== KING) throw new Refused("invalid_move", "You can't do that right now");
        const stack = existing(side[action.stack_idx]);
        personal.pop();
        stack.push(card);
        const moved = move({ zone: "personal", seat }, { zone: "side", seat, stack: action.stack_idx }, card);
        const refill = this.#refill(seat);
        return [moved, this.#personalUpdated(seat), ...refill, ...(refill.length > 0 ? [this.#dealerUpdated()] : [])];
      }
    }
  }

  // --- Parts of a move ------------------------------------------------------

  /** `card` has left `from` and fits on `scale`: puts it there, with all that follows. */
  #toScale(seat: number, from: Zone, card: Card, scale: number): ServerEvent[] {
    const pile = (this.#scales[scale] ??= []);
    pile.push(card);
    this.#boards[seat].played += 1;

    const complete = pile.length === SCALE_LENGTH;
    if (complete) {
      this.#discard.push(...pile);
      this.#scales[scale] = null;
    }
    const refill = this.#refill(seat);

    const events = [move(from, { zone: "scale", scale }, card)];
    if (from.zone === "personal") events.push(this.#personalUpdated(seat));
    events.push(...refill);
    if (complete) events.push({ type: "scale_completed", scale });
    if (complete || refill.length > 0) events.push(this.#dealerUpdated());
    return events;
  }

  /** A hand that ran out during the turn is dealt full again. */
  #refill(seat: number): ServerEvent[] {
    return this.#boards[seat].hand.length === 0 ? this.#deal(seat, HAND_SIZE) : [];
  }

  #deal(seat: number, count: number): ServerEvent[] {
    const { hand } = this.#boards[seat];
    const events: ServerEvent[] = [];
    for (let i = 0; i < count; i++) {
      const card = this.#drawOne();
      if (!card) break;
      hand.push(card);
      const to: Zone = { zone: "hand", seat, index: hand.length - 1 };
      events.push(move({ zone: "dealer" }, to, seat === YOU ? card : back(card)));
    }
    return events;
  }

  #drawOne(): Card | undefined {
    if (this.#drawPile.length <= RECYCLE_AT && this.#discard.length > 0) {
      this.#recycled += 1;
      this.#drawPile = [...shuffled(this.#discard, this.#recycled), ...this.#drawPile];
      this.#discard = [];
    }
    return this.#drawPile.pop();
  }

  #freeScale(card: Card): number {
    const scale = card.value === ACE ? this.#scales.indexOf(null) : -1;
    if (scale === -1) throw doesNotFit();
    return scale;
  }

  #fits(card: Card, scale: number): boolean {
    const pile = this.#scales[scale];
    return pile !== undefined && scaleAccepts(pile && { scale_idx: scale, cards: pile }, card);
  }

  #checkFits(card: Card, scale: number): void {
    if (!this.#fits(card, scale)) throw doesNotFit();
  }

  /**
   * A player who can do nothing at all is passed over: no hand, nothing left
   * to draw, and no card on top of a pile that can move. If the other one
   * can't move either, the game is a draw.
   */
  #passIfStuck(): ServerEvent[] {
    if (this.#result || !this.#isStuck(this.#turn)) return [];
    if (this.#isStuck(1 - this.#turn)) return [this.#end(null, "no_moves_left")];
    return [this.#nextTurn("stuck")];
  }

  #isStuck(seat: number): boolean {
    const { hand, personal, side } = this.#boards[seat];
    if (hand.length > 0 || this.#drawPile.length > 0 || this.#discard.length > 0) return false;
    if (personal.at(-1)?.value === KING) return false;
    const tops = [personal, ...side].flatMap((pile) => pile.slice(-1));
    return !tops.some((card) => this.#scales.some((_, scale) => this.#fits(card, scale)));
  }

  #nextTurn(ended_by: TurnEnd): ServerEvent {
    this.#turn = 1 - this.#turn;
    this.#turnNumber += 1;
    this.#drawn = false;
    this.#endsAt = turnEnd();
    return { type: "turn", seat: this.#turn, number: this.#turnNumber, ends_at: this.#endsAt, ended_by };
  }

  #end(winner: number | null, reason: GameResult["reason"]): ServerEvent {
    const stats = ({ played, hand, personal }: Board) => ({ cards_played: played, cards_left: hand.length + personal.length });
    this.#result = {
      winner,
      reason,
      turns: this.#turnNumber,
      duration_ms: Date.now() - this.#startedAt,
      players: [stats(this.#boards[YOU]), stats(this.#boards[OPPONENT])],
      board: this.#view((_, card) => card),
    };
    return { type: "game_over", result: this.#result, score: this.score };
  }

  // --- What you see -----------------------------------------------------------

  #view(show: (seat: number, card: Card) => CardView): GameView {
    return {
      boards: this.#boards.map(
        (b, seat): BoardView => ({
          seat,
          hand: b.hand.map((card) => show(seat, card)),
          personal: personalView(b),
          side: b.side.map((stack) => [...stack]) as BoardView["side"],
        }),
      ),
      scales: this.#scales.map((pile, i) => pile && { scale_idx: i, cards: [...pile] }),
      dealer: this.#dealerView(),
      turn: { seat: this.#turn, number: this.#turnNumber, ends_at: this.#endsAt },
    };
  }

  #dealerView(): DealerView {
    return { count: this.#drawPile.length, preview: nextColors(this.#drawPile), discard: [...this.#discard] };
  }

  #dealerUpdated(): ServerEvent {
    return { type: "dealer_updated", dealer: this.#dealerView() };
  }

  #personalUpdated(seat: number): ServerEvent {
    return { type: "personal_pile_updated", seat, pile: personalView(this.#boards[seat]) };
  }
}

// ---------------------------------------------------------------------------

function board(hand: Card[], personal: Card[], side: Card[][] = []): Board {
  return {
    hand: [...hand],
    personal: [...personal].reverse(),
    side: Array.from({ length: SIDE_STACKS }, (_, i) => [...(side[i] ?? [])]),
    played: 0,
  };
}

function cardsOf({ hand = [], personal = [], side = [] }: Partial<BoardSetup>): Card[] {
  return [...hand, ...personal, ...side.flat()];
}

function without(deck: Card[], ...used: Card[][]): Card[] {
  const ids = new Set(used.flat().map(cardId));
  return deck.filter((card) => !ids.has(cardId(card)));
}

/** A lesson that couldn't happen at a real table is a mistake: say so at once. */
function checkSetup({ you, opponent = {}, scales = [], draw = [] }: PracticeSetup): void {
  const seen = new Set<string>();
  for (const card of [...cardsOf(you), ...cardsOf(opponent), ...scales.flat(), ...draw]) {
    const id = cardId(card);
    if (seen.has(id)) throw new Error(`The setup uses ${id} twice`);
    seen.add(id);
  }
  if (scales.length > MAX_SCALES) throw new Error("The setup has too many scales");
  if ([you, opponent].some(({ side = [] }) => side.length > SIDE_STACKS)) throw new Error("The setup has too many side stacks");
  for (const [i, pile] of scales.entries()) {
    const fits = pile.every((card, at) => scaleAccepts({ scale_idx: i, cards: pile.slice(0, at) }, card));
    if (!fits || pile.length === 0 || pile.length >= SCALE_LENGTH) throw new Error(`Scale ${i} of the setup breaks the rules`);
  }
}

function personalView({ personal }: Board): PersonalPileView {
  return { count: personal.length, top: personal.at(-1) ?? null, colors: nextColors(personal.slice(0, -1)) };
}

/** The backs of a pile's next cards, nearest first. */
function nextColors(pile: Card[]) {
  return pile.slice(-PREVIEW_SIZE).reverse().map((card) => card.deck);
}

function back(card: Card): CardView {
  return { deck: card.deck };
}

function move(from: Zone, to: Zone, card: CardView): ServerEvent {
  return { type: "card_moved", from, to, card };
}

function existing<T>(found: T | undefined): T {
  if (found === undefined) throw new Refused("card_not_found", "There is no such card or stack");
  return found;
}

function doesNotFit(): Refused {
  return new Refused("invalid_move", "This card doesn't fit there");
}

function turnEnd(): number {
  return Date.now() + TURN_SECONDS * 1000;
}
