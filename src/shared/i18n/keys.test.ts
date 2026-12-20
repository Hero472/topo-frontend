import { expect, it } from "vitest";
import en from "./en.json";
import es from "./es.json";
import pt from "./pt.json";

function keys(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" ? keys(child, `${prefix}${key}.`) : [prefix + key],
  );
}

it("has every text in every language", () => {
  const english = keys(en).sort();
  expect(keys(es).sort()).toEqual(english);
  expect(keys(pt).sort()).toEqual(english);
});
