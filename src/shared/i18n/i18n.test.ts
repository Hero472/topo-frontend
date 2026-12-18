import { describe, expect, it } from "vitest";
import { resolveLanguage } from "./index";

describe("resolveLanguage", () => {
  it("uses the saved language", () => {
    expect(resolveLanguage("pt", ["en-US"])).toBe("pt");
  });

  it("falls back to the first supported browser language", () => {
    expect(resolveLanguage(null, ["fr-FR", "pt-BR", "en"])).toBe("pt");
    expect(resolveLanguage("klingon", ["EN-gb"])).toBe("en");
  });

  it("defaults to Spanish", () => {
    expect(resolveLanguage(null, ["fr", "de"])).toBe("es");
    expect(resolveLanguage(null, [])).toBe("es");
  });
});
