import { describe, expect, it } from "vitest";
import { ApiError, createApi } from "./api";
import { fakeFetch } from "./testing";

describe("createApi", () => {
  it("sends the token and the settings when creating a room", async () => {
    const { fetch, calls } = fakeFetch({ body: { game_id: "g1", invite_code: "xk7m2p" } });
    const api = createApi("http://topo.test", fetch);

    const room = await api.createRoom("secret", { turn_seconds: 30 });

    expect(room.invite_code).toBe("xk7m2p");
    expect(calls[0].url).toBe("http://topo.test/api/games");
    expect(calls[0].init.method).toBe("POST");
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe("Bearer secret");
    expect(JSON.parse(calls[0].init.body as string)).toEqual({ settings: { turn_seconds: 30 } });
  });

  it("puts the invite key in the preview query", async () => {
    const { fetch, calls } = fakeFetch({ body: { join: "new" } });
    await createApi("", fetch).previewInvite("XK7 M2P", "k/1");
    expect(calls[0].url).toBe("/api/games/XK7%20M2P?key=k%2F1");
  });

  it("turns the server's error body into an ApiError", async () => {
    const { fetch } = fakeFetch({ status: 401, body: { error: "Missing or unknown session token" } });
    const error = await createApi("", fetch).quickMatch("old").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(401);
    expect((error as ApiError).isUnauthorized).toBe(true);
    expect((error as ApiError).message).toBe("Missing or unknown session token");
  });

  it("reads the server's health, and refuses a page served in its place", async () => {
    const { fetch, calls } = fakeFetch({ body: { status: "ok", version: "dev", uptime_seconds: 5, rooms: 3, connections: 4 } });
    expect(await createApi("", fetch).health()).toEqual({ rooms: 3, connections: 4 });
    expect(calls[0].url).toBe("/health");

    const page = (async () => new Response("<!doctype html>")) as unknown as typeof fetch;
    await expect(createApi("", page).health()).rejects.toBeInstanceOf(ApiError);
  });

  it("reports a network failure as status 0", async () => {
    const failing = (() => Promise.reject(new TypeError("Failed to fetch"))) as unknown as typeof fetch;
    const error = await createApi("", failing).listRooms().catch((e: unknown) => e);
    expect((error as ApiError).status).toBe(0);
  });
});
