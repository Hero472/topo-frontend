import type { CardView } from "../../net";
import type { TranslationKeys } from "../../shared/i18n";
import { cards } from "./practice";

export type RuleId = "goal" | "turn" | "scales" | "pile" | "side" | "kings" | "win" | "deck" | "tips";

/** One part of the rules, in full: a few cards and what to know about them. */
export interface Rule {
  id: RuleId;
  title: TranslationKeys;
  picture: CardView[];
  lines: TranslationKeys[];
  /** The line most often missed: it stands out. */
  key?: TranslationKeys;
}

const back = { deck: "blue" } as const;

/** Every rule of the game, in the order to learn them. */
export const RULES: readonly Rule[] = [
  {
    id: "goal",
    title: "learn.rules.goal.title",
    picture: [back, back, ...cards("6h")],
    lines: ["learn.rules.goal.win", "learn.rules.goal.deal", "learn.rules.goal.last"],
  },
  {
    id: "turn",
    title: "learn.rules.turn.title",
    picture: [back, ...cards("9d")],
    lines: ["learn.rules.turn.draw", "learn.rules.turn.play", "learn.rules.turn.end", "learn.rules.turn.clock"],
    key: "learn.rules.turn.end",
  },
  {
    id: "scales",
    title: "learn.rules.scales.title",
    picture: cards("As 2h* 3c"),
    lines: ["learn.rules.scales.order", "learn.rules.scales.ace", "learn.rules.scales.queen"],
  },
  {
    id: "pile",
    title: "learn.rules.pile.title",
    picture: [back, ...cards("4h")],
    lines: ["learn.rules.pile.top", "learn.rules.pile.where", "learn.rules.pile.refill"],
  },
  {
    id: "side",
    title: "learn.rules.side.title",
    picture: cards("9c Jd* 6s"),
    lines: ["learn.rules.side.store", "learn.rules.side.top", "learn.rules.side.where"],
  },
  {
    id: "kings",
    title: "learn.rules.kings.title",
    picture: cards("3c Kh 5s*"),
    lines: ["learn.rules.kings.any", "learn.rules.kings.open", "learn.rules.kings.row", "learn.rules.kings.pile"],
    key: "learn.rules.kings.row",
  },
  {
    id: "win",
    title: "learn.rules.win.title",
    picture: cards("9c"),
    lines: ["learn.rules.win.order", "learn.rules.win.scale", "learn.rules.win.stuck"],
  },
  {
    id: "deck",
    title: "learn.rules.deck.title",
    picture: [back, back, back, back, back],
    lines: ["learn.rules.deck.shuffle"],
  },
];

/** Advice, not rules: only its lesson shows it. */
export const TIPS: Rule = {
  id: "tips",
  title: "learn.rules.tips.title",
  picture: cards("10s Kh 2d*"),
  lines: ["learn.rules.tips.pile", "learn.rules.tips.store", "learn.rules.tips.opponent", "learn.rules.tips.kings"],
};

export function ruleOf(id: RuleId): Rule {
  const rule = RULES.find((r) => r.id === id);
  if (!rule) throw new Error(`No rule "${id}"`);
  return rule;
}
