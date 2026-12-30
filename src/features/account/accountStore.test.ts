import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAuthApi } from "../../net";
import { fakeFetch, stubLocalStorage } from "../../net/testing";
import { createAccountStore } from "./accountStore";

const ana = { id: "a1", username: "ana", email: "ana@example.com", email_verified: false, has_password: true, next_step: null };
const saved = (player_id: string, account: boolean) => JSON.stringify({ token: "t", player_id, name: "Ana", account });

describe("account store", () => {
  let storage: Map<string, string>;
  beforeEach(() => {
    storage = stubLocalStorage();
  });

  function setUp(...answers: Parameters<typeof fakeFetch>) {
    const { fetch, calls } = fakeFetch(...answers);
    const restart = vi.fn(async () => {});
    return { store: createAccountStore(createAuthApi("", fetch), restart), restart, calls };
  }

  it("asks once who is logged in", async () => {
    storage.set("topo.session", saved("a1", true));
    const { store, restart, calls } = setUp({ body: ana });
    await Promise.all([store.load(), store.load()]);
    expect(store.get()).toEqual({ status: "user", user: ana });
    expect(calls).toHaveLength(1);
    expect(restart).not.toHaveBeenCalled();
  });

  it("gets a new session when the saved one is not theirs, as after Google", async () => {
    storage.set("topo.session", saved("guest-1", false));
    const { store, restart } = setUp({ body: ana });
    await store.load();
    expect(restart).toHaveBeenCalledOnce();
  });

  it("leaves a guest's session alone, also when accounts are down", async () => {
    storage.set("topo.session", saved("guest-1", false));
    const guest = setUp({ status: 401, body: { message: "log in", code: "unauthorized" } });
    await guest.store.load();
    expect(guest.store.get().status).toBe("guest");

    const down = setUp({ status: 503, body: { message: "down", code: "accounts_unavailable" } });
    await down.store.load();
    expect(down.store.get().status).toBe("unavailable");
    expect(guest.restart).not.toHaveBeenCalled();
    expect(down.restart).not.toHaveBeenCalled();
  });

  it("logs in, and stays logged in if the new session fails", async () => {
    const { store, restart } = setUp({ body: { status: "logged_in", user: ana } });
    restart.mockRejectedValueOnce(new Error("offline"));
    await store.login("ana", "secret-1");
    expect(store.get().status).toBe("user");
    expect(restart).toHaveBeenCalledOnce();
  });

  it("logs out even if the login had ended, but not if the server didn't answer", async () => {
    const { store, restart } = setUp(
      { body: { status: "logged_in", user: ana } },
      { status: 503, body: {} },
      { status: 401, body: {} },
    );
    await store.login("ana", "secret-1");
    await expect(store.logout()).rejects.toMatchObject({ status: 503 });
    expect(store.get().status).toBe("user");
    await store.logout();
    expect(store.get().status).toBe("guest");
    expect(restart).toHaveBeenCalledTimes(2);
  });
});
