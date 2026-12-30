import { expect, it } from "vitest";
import { ApiError } from "../../net";
import { accountError } from "./accountErrors";
import { checkPassword, checkUsername } from "./accountRules";

it("explains what the server refused", () => {
  expect(accountError(new ApiError(409, "", "username_taken"))).toBe("account.errors.usernameTaken");
  expect(accountError(new ApiError(401, "", "unauthorized"), { unauthorized: "account.errors.wrongLogin" })).toBe("account.errors.wrongLogin");
  expect(accountError(new ApiError(429, ""))).toBe("account.errors.tooMany");
  expect(accountError(new ApiError(404, "not found"), { 404: "account.errors.emailsOff" })).toBe("account.errors.emailsOff");
  expect(accountError(new ApiError(500, "", "internal"))).toBe("account.errors.unavailable");
  expect(accountError(new ApiError(0, "Failed to fetch"))).toBe("account.errors.network");
});

it("checks usernames and passwords like the server does", () => {
  expect(checkUsername(" Ana_1.x ")).toBeNull();
  for (const bad of ["an", "a".repeat(21), "ana maría", "ana@b"]) expect(checkUsername(bad)).toBe("account.errors.username");
  expect(checkPassword("12345678")).toBeNull();
  expect(checkPassword("1234567")).toBe("account.errors.passwordShort");
  expect(checkPassword("ñ".repeat(37))).toBe("account.errors.passwordLong");
});
