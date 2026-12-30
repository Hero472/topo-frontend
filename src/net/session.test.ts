import { beforeEach, describe, expect, it } from "vitest";
import { createApi } from "./api";
import { ensureSession, loadSession, restartSession, savedName, setPlayerName, withSession } from "./session";
import { fakeFetch, stubLocalStorage } from "./testing";

const alice = { token: "t1", player_id: "p1", name: "Alice", account: false };

describe("session", () => {
  let storage: Map<string, string>;
  beforeEach(() => {
    storage = stubLocalStorage();
  });

  it("creates a session once and then reuses the saved one", async () => {
    const { fetch, calls } = fakeFetch({ body: alice });
    const api = createApi("", fetch);

    const [a, b] = await Promise.all([ensureSession(api), ensureSession(api)]);
    const c = await ensureSession(api);

    expect(a).toEqual(alice);
    expect(b).toEqual(alice);
    expect(c).toEqual(alice);
    expect(calls).toHaveLength(1);
    expect(loadSession()).toEqual(alice);
  });

  it("asks for the saved name when the server forgot the session", async () => {
    storage.set("topo.session", JSON.stringify(alice));
    storage.set("topo.name", "Alice");
    const { fetch, calls } = fakeFetch(
      { status: 401, body: { error: "Missing or unknown session token" } },
      { body: { ...alice, token: "t2" } },
      { body: { invite_code: "abc", created: true } },
    );
    const api = createApi("", fetch);

    const match = await withSession(api, (token) => api.quickMatch(token));

    expect(match.invite_code).toBe("abc");
    expect(JSON.parse(calls[1].init.body as string)).toEqual({ name: "Alice" });
    expect((calls[2].init.headers as Record<string, string>).Authorization).toBe("Bearer t2");
    expect(loadSession()?.token).toBe("t2");
  });

  it("renames the saved session", async () => {
    storage.set("topo.session", JSON.stringify(alice));
    const { fetch } = fakeFetch({ body: { name: "Alicia" } });

    const session = await setPlayerName(createApi("", fetch), "Alicia");

    expect(session).toEqual({ ...alice, name: "Alicia" });
    expect(savedName()).toBe("Alicia");
  });

  it("reads a session saved before there were accounts as a guest's", () => {
    storage.set("topo.session", JSON.stringify({ token: "t1", player_id: "p1", name: "Alice" }));
    expect(loadSession()).toEqual(alice);
  });

  it("plays as the account after a login, and as the same guest after a logout", async () => {
    storage.set("topo.session", JSON.stringify(alice));
    storage.set("topo.name", "Alice");
    const account = { token: "t2", player_id: "a1", name: "alice-topo", account: true };
    const { fetch, calls } = fakeFetch({ body: account }, { body: { ...alice, token: "t3" } });
    const api = createApi("", fetch);

    expect(await restartSession(api)).toEqual(account);
    expect(loadSession()).toEqual(account);
    expect(savedName()).toBe("Alice");

    await restartSession(api);
    expect(JSON.parse(calls[1].init.body as string)).toEqual({ name: "Alice" });
  });

  it("drops a guest's session that arrives after a login", async () => {
    const account = { token: "t2", player_id: "a1", name: "alice-topo", account: true };
    const answers: ((response: Response) => void)[] = [];
    const slow = (() => new Promise<Response>((resolve) => answers.push(resolve))) as unknown as typeof fetch;
    const api = createApi("", slow);

    const before = ensureSession(api);
    const after = restartSession(api);
    answers[1](new Response(JSON.stringify(account)));
    await after;
    answers[0](new Response(JSON.stringify(alice)));

    expect(await before).toEqual(account);
    expect(loadSession()).toEqual(account);
  });

  it("renames an account whose session the server forgot", async () => {
    const account = { token: "t1", player_id: "a1", name: "alice-topo", account: true };
    storage.set("topo.session", JSON.stringify(account));
    const { fetch } = fakeFetch({ status: 401, body: {} }, { body: { ...account, token: "t2" } }, { body: { name: "Ali" } });

    expect(await setPlayerName(createApi("", fetch), "Ali")).toEqual({ ...account, token: "t2", name: "Ali" });
    expect(savedName()).toBeNull();
  });

  it("ignores a corrupt saved session", () => {
    storage.set("topo.session", "{not json");
    expect(loadSession()).toBeNull();
  });
});
