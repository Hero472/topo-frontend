import { expect, it } from "vitest";
import { ApiError } from "./api";
import { createAuthApi } from "./auth";
import { fakeFetch } from "./testing";

const ana = { id: "a1", username: "ana", email: "ana@example.com", email_verified: false, has_password: true, next_step: null };

it("logs in and returns the user", async () => {
  const { fetch, calls } = fakeFetch({ body: { status: "logged_in", user: ana } });
  expect(await createAuthApi("", fetch).login("ana", "secret-1")).toEqual(ana);
  expect(calls[0].url).toBe("/api/auth/login");
  expect(JSON.parse(calls[0].init.body as string)).toEqual({ login: "ana", password: "secret-1" });
});

it("keeps the code of an error", async () => {
  const { fetch } = fakeFetch({ status: 409, body: { message: "username taken", code: "username_taken" } });
  const error = await createAuthApi("", fetch).register({ username: "ana", email: "a@b.cl", password: "secret-1" }).catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status: 409, code: "username_taken", message: "username taken" });
});

it("sends a body even when there is no password to send", async () => {
  const { fetch, calls } = fakeFetch({ body: { url: "https://accounts.google.com/x" } });
  expect(await createAuthApi("", fetch).connectGoogle()).toBe("https://accounts.google.com/x");
  expect(calls[0].init.body).toBe("{}");
});
