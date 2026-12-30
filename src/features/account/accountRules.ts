import type { TranslationKeys } from "../../shared/i18n";

export const PASSWORD_MIN = 8;
export const USERNAME_MAX = 20;

/** What is wrong with a username before asking the server, if anything. Capitals are fine: it is saved in lowercase. */
export function checkUsername(username: string): TranslationKeys | null {
  return /^[a-z0-9._+-]{3,20}$/i.test(username.trim()) ? null : "account.errors.username";
}

export function checkPassword(password: string): TranslationKeys | null {
  return password.length >= PASSWORD_MIN ? null : "account.errors.passwordShort";
}
