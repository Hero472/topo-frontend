import type { CardView } from "../../net";
import type { TranslationKeys } from "../../shared/i18n";
import { cards } from "./practice";

/** A rule at a glance: a few cards and one sentence. */
export interface Rule {
  id: string;
  title: TranslationKeys;
  text: TranslationKeys;
  picture: CardView[];
}

const back = { deck: "blue" } as const;

const rule = (id: "goal" | "turn" | "scales" | "kings" | "refill" | "side" | "pile" | "full", picture: CardView[]): Rule => ({
  id,
  title: `learn.rules.${id}.title`,
  text: `learn.rules.${id}.text`,
  picture,
});

export const RULES: readonly Rule[] = [
  rule("goal", [back, back, ...cards("6h")]),
  rule("turn", [back, ...cards("9d")]),
  rule("scales", cards("As 2h* 3c")),
  rule("full", cards("10s Jd Qh*")),
  rule("kings", cards("3c Kh 5s*")),
  rule("refill", [back, back, back, back, back]),
  rule("side", cards("9c Jd* 6s")),
  rule("pile", [back, ...cards("Kd")]),
];
