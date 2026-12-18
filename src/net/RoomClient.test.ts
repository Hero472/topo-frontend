import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApi } from "./api";
import { envelope } from "./fixtures";
import { RoomClient } from "./RoomClient";
import { RequestError, type SocketLike } from "./RoomConnection";
import { fakeFetch, stubLocalStorage } from "./testing";

class FakeSocket implements SocketLike {
  readyState = 1;
  sent: Array<Record<string, unknown>> = [];
  closedWith: number | null = null;
  onmessage: SocketLike["onmessage"] = null;
  onclose: SocketLike["onclose"] = null;
  onerror: SocketLike["onerror"] = null;
  readonly url: string;

  constructor(url: string) {
    this.url = url;
  }

  send(data: string) {
    this.sent.push(JSON.parse(data));
  }
  close(code = 1000) {
    this.closedWith = code;
    this.readyState = 3;
  }
  /** The server sends a message. */
  receive(message: object) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }
  /** The server closes the socket. */
  drop(code: number, reason = "") {
    this.readyState = 3;
    this.onclose?.({ code, reason });
  }
  lastReqId(): number {
    return this.sent.at(-1)?.req_id as number;
  }
}

const session = { token: "t1", player_id: "00000000-0000-0000-0000-000000000001", name: "Alice" };

function setup(...apiResponses: Array<{ status?: number; body?: unknown }>) {
  const sockets: FakeSocket[] = [];
  const { fetch, calls } = fakeFetch(...apiResponses);
  const client = new RoomClient({
    inviteCode: "xk7m2p",
    inviteKey: "secret-key",
    api: createApi("", fetch),
    wsBase: "ws://topo.test",
    createSocket: (url) => {
      const socket = new FakeSocket(url);
      sockets.push(socket);
      return socket;
    },
  });
  const latest = () => sockets[sockets.length - 1];
  return { client, sockets, latest, calls };
}

/** Lets the session promise settle and the socket open. */
const settle = () => vi.advanceTimersByTimeAsync(0);

const welcome = (seq = 1) => ({ ...envelope("welcome, to a player mid-game"), seq });

describe("RoomClient", () => {
  let storage: Map<string, string>;
  beforeEach(() => {
    vi.useFakeTimers();
    storage = stubLocalStorage();
    storage.set("topo.session", JSON.stringify(session));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("connects with the token, version and invite key, and opens on the welcome", async () => {
    const { client, latest } = setup();
    client.connect();
    await settle();

    expect(latest().url).toBe("ws://topo.test/ws/xk7m2p?token=t1&v=1&key=secret-key");
    expect(client.getStatus()).toEqual({ state: "connecting" });

    latest().receive(welcome());
    expect(client.getStatus()).toEqual({ state: "open" });
    expect(client.getState().status).toBe("in_room");
  });

  it("resolves a move when its reply is ok, and rejects with the server's code", async () => {
    const { client, latest } = setup();
    client.connect();
    await settle();
    latest().receive(welcome());

    const draw = client.draw();
    expect(latest().sent.at(-1)).toEqual({ type: "draw", req_id: 1 });
    latest().receive({ seq: 2, kind: "reply", req_id: 1, ok: true });
    await expect(draw).resolves.toBeUndefined();

    const play = client.playHand(0, 2);
    latest().receive({ seq: 3, kind: "reply", req_id: latest().lastReqId(), ok: false, error: { code: "invalid_move", message: "No" } });
    await expect(play).rejects.toMatchObject({ name: "RequestError", code: "invalid_move" });
  });

  it("refuses a request while disconnected and fails pending ones when the socket drops", async () => {
    const { client, latest } = setup();
    await expect(client.ready()).rejects.toBeInstanceOf(RequestError);

    client.connect();
    await settle();
    latest().receive(welcome());
    const pending = client.ready();
    latest().drop(1006);
    await expect(pending).rejects.toMatchObject({ code: "disconnected" });
  });

  it("reconnects with backoff after a drop and gets a fresh welcome", async () => {
    const { client, sockets, latest } = setup();
    client.connect();
    await settle();
    latest().receive(welcome());

    latest().drop(1006);
    expect(client.getStatus()).toEqual({ state: "reconnecting", attempt: 1, reason: "dropped" });
    await vi.advanceTimersByTimeAsync(500);
    expect(sockets).toHaveLength(2);

    latest().receive(welcome());
    expect(client.getStatus()).toEqual({ state: "open" });
  });

  it("stays closed on a close code that can't recover", async () => {
    const { client, sockets, latest } = setup();
    client.connect();
    await settle();
    latest().drop(4005, "full");

    await vi.advanceTimersByTimeAsync(60_000);
    expect(client.getStatus()).toEqual({ state: "closed", reason: "room_full", code: 4005, message: "full" });
    expect(sockets).toHaveLength(1);
  });

  it("gets a new session when the server forgot ours (4001)", async () => {
    const { client, latest, calls } = setup({ body: { ...session, token: "t2" } });
    client.connect();
    await settle();
    latest().drop(4001);
    await settle();

    expect(calls[0].url).toBe("/api/session");
    expect(latest().url).toContain("token=t2");
  });

  it("asks for a resync when a message went missing", async () => {
    const { client, latest } = setup();
    client.connect();
    await settle();
    latest().receive(welcome(1));
    latest().receive({ ...envelope("player_ready"), seq: 5 });
    expect(latest().sent.at(-1)).toMatchObject({ type: "resync" });
  });

  it("tells subscribers and event listeners, and fetches the room again when someone joins", async () => {
    const { client, latest } = setup();
    const changed = vi.fn();
    const events = vi.fn();
    client.subscribe(changed);
    client.onEvent(events);
    client.connect();
    await settle();
    latest().receive(welcome());
    latest().receive({ ...envelope("reaction"), seq: 2 });
    latest().receive({ ...envelope("player_joined"), seq: 3 });

    expect(changed).toHaveBeenCalled();
    expect(events.mock.calls.map(([e]) => e.type)).toEqual(["welcome", "reaction", "player_joined"]);
    expect(latest().sent.at(-1)).toMatchObject({ type: "resync" });
  });

  it("disconnects without leaving, and can connect again", async () => {
    const { client, sockets, latest } = setup();
    client.connect();
    await settle();
    client.disconnect();
    expect(sockets[0].closedWith).toBe(1000);
    expect(sockets[0].sent).toEqual([]);

    client.connect();
    await settle();
    latest().receive(welcome());
    expect(sockets).toHaveLength(2);
    expect(client.getStatus().state).toBe("open");
  });

  it("sends every setting when changing one", async () => {
    const { client, latest } = setup();
    client.connect();
    await settle();
    latest().receive(welcome());
    void client.updateSettings({ turn_seconds: 30 });
    expect(latest().sent.at(-1)).toMatchObject({
      type: "update_settings",
      settings: { allow_spectators: true, chat: true, name: "", turn_seconds: 30, visibility: "private" },
    });
  });
});
