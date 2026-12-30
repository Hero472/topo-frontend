import { ApiError } from "../../net";
import type { TranslationKeys } from "../../shared/i18n";

const byCode: Record<string, TranslationKeys> = {
  unauthorized: "account.errors.loggedOut",
  forbidden: "account.errors.wrongPassword",
  username_length: "account.errors.username",
  username_taken: "account.errors.usernameTaken",
  email_taken: "account.errors.emailTaken",
  password_too_short: "account.errors.passwordShort",
  too_many_attempts: "account.errors.tooMany",
  blocked: "account.errors.blocked",
  invalid: "account.errors.invalid",
  accounts_unavailable: "account.errors.unavailable",
};

/**
 * What to tell someone when the server refuses. `special` are codes that mean something else on
 * this form, or a status, for an answer without a code.
 */
export function accountError(error: unknown, special: Record<string, TranslationKeys> = {}): TranslationKeys {
  if (!(error instanceof ApiError) || error.status === 0) return "account.errors.network";
  const known = error.code ? (special[error.code] ?? byCode[error.code]) : special[error.status];
  return known ?? (error.status === 429 ? "account.errors.tooMany" : "account.errors.unavailable");
}
