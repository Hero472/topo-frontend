import { expect, it } from "vitest";
import { RULES, TIPS } from "./rules";
import { en, es, pt } from "./testTexts";

it("has every rule written in every language, and shows every one written", () => {
  for (const texts of [en, es, pt]) {
    for (const rule of [...RULES, TIPS]) {
      for (const key of [rule.title, ...rule.lines]) expect(texts(key), key).toBeTruthy();
      const written = Object.keys(texts(`learn.rules.${rule.id}`) as unknown as object).map((name) => `learn.rules.${rule.id}.${name}`);
      expect([rule.title, ...rule.lines].sort()).toEqual(written.sort());
    }
  }
});

it("makes only a line of its own stand out", () => {
  for (const { key, lines } of RULES) if (key) expect(lines).toContain(key);
});
