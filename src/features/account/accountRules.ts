import type { User } from "../../net";
import type { TranslationKeys } from "../../shared/i18n";

export const PASSWORD_MIN = 8;
const PASSWORD_MAX_BYTES = 72;
export const USERNAME_MAX = 20;

/** False too while the server can't send emails: then nobody has to. */
export function needsToVerify(user: User): boolean {
  return user.next_step === "email_not_verified";
}

/** What is wrong with a username before asking the server, if anything. Capitals are fine: it is saved in lowercase. */
export function checkUsername(username: string): TranslationKeys | null {
  return /^[a-z0-9._+-]{3,20}$/i.test(username.trim()) ? null : "account.errors.username";
}

export function checkPassword(password: string): TranslationKeys | null {
  if (password.length < PASSWORD_MIN) return "account.errors.passwordShort";
  return new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES ? "account.errors.passwordLong" : null;
}
