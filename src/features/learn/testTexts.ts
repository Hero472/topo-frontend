import enTexts from "../../shared/i18n/en.json";
import esTexts from "../../shared/i18n/es.json";
import ptTexts from "../../shared/i18n/pt.json";

/** A text in one language, whichever is chosen: for tests. */
const texts = (all: object) => (key: string) => key.split(".").reduce<unknown>((value, part) => (value as Record<string, unknown>)[part], all) as string;

export const en = texts(enTexts);
export const es = texts(esTexts);
export const pt = texts(ptTexts);
