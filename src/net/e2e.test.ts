/**
 * Plays the start of a real game against a running backend. Skipped unless
 * TOPO_E2E_URL is set:
 *
 *   TOPO_E2E_URL=http://localhost:8080 pnpm test src/net/e2e
 *
 * The strongest check here: after real moves, the state our reducer built
 * from events must equal the state the server sends on a resync.
 */
import { describe, expect, it } from "vitest";
import { createApi, type Session } from "./api";
import { RoomClient } from "./RoomClient";
import type { RoomState } from "./roomReducer";
import { scaleAccepts, isFaceUp } from "./rules";
import { boardOf, currentGame, mySeat } from "./selectors";

const baseUrl: string | undefined = import.meta.env.TOPO_E2E_URL;

function until(client: RoomClient, check: (state: RoomState) => boolean, what: string, ms = 8_000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (check(client.getState())) return resolve();
    const timer = setTimeout(() => {
      stop();
      reject(new Error(`Timed out waiting for ${what}`));
    }, ms);
    const stop = client.subscribe(() => {
      if (!check(client.getState())) return;
      clearTimeout(timer);
      stop();
      resolve();
    });
  });
}

function clientFor(session: Session, inviteCode: string, inviteKey?: string) {
  return new RoomClient({
    inviteCode,
    inviteKey,
    wsBase: baseUrl!.replace(/^http/, "ws"),
    tokens: { get: async () => session.token, renew: async () => session.token },
  });
}

/** Plays every card from the hand that fits a scale. Returns how many. */
async function playWhatFits(client: RoomClient): Promise<number> {
  let played = 0;
  for (;;) {
    const state = client.getState();
    const game = currentGame(state)!;
    const hand = boardOf(game, mySeat(state)!)!.hand;
    let move: (() => Promise<void>) | null = null;
    hand.forEach((card, h) => {
      if (move || !isFaceUp(card)) return;
      game.scales.forEach((scale, s) => {
        if (move || !scaleAccepts(scale, card)) return;
        move = scale ? () => client.playHand(h, s) : () => client.openScale(h);
      });
    });
    if (!move) return played;
    await (move as () => Promise<void>)();
    played += 1;
  }
}

describe.skipIf(!baseUrl)("protocol v1 against a real backend", () => {
  it("creates a room, seats two players, and keeps the same state as the server", { timeout: 30_000 }, async () => {
    const api = createApi(baseUrl);
    const alice = await api.createSession("Alice");
    const bob = await api.createSession("Bob");
    const { invite_code } = await api.createRoom(alice.token, { turn_seconds: 60 });

    const host = clientFor(alice, invite_code);
    host.connect();
    await until(host, (s) => s.status === "in_room", "Alice's welcome");
    const hostState = host.getState();
    if (hostState.status !== "in_room") throw new Error("unreachable");
    expect(hostState.you.seat).toBe(0);
    expect(hostState.room.host).toBe(0);
    const key = hostState.room.invite_key;
    expect(key).toBeTruthy();

    const preview = await api.previewInvite(invite_code, key, bob.token);
    expect(preview.join).toBe("new");

    const guest = clientFor(bob, invite_code, key);
    guest.connect();
    await until(guest, (s) => s.status === "in_room", "Bob's welcome");
    expect(mySeat(guest.getState())).toBe(1);
    // The host's copy of Bob's seat gets his player_id from the automatic resync.
    await until(host, (s) => s.status === "in_room" && s.room.seats[1]?.player_id === bob.player_id, "Bob's seat on Alice's side");

    await host.chat("good luck!");
    await until(guest, (s) => s.status === "in_room" && s.room.chat.some((l) => l.text === "good luck!"), "the chat line");

    await Promise.all([host.ready(), guest.ready()]);
    await Promise.all([
      until(host, (s) => currentGame(s) !== null, "the game to start", 10_000),
      until(guest, (s) => currentGame(s) !== null, "the game to start", 10_000),
    ]);

    // Play two turns: draw, play whatever fits, end the turn with a side move.
    for (let turn = 0; turn < 2; turn += 1) {
      const game = currentGame(host.getState())!;
      const mover = game.turn.seat === 0 ? host : guest;
      const waiter = mover === host ? guest : host;
      const number = game.turn.number;

      await mover.draw();
      const handAfterDraw = boardOf(currentGame(mover.getState())!, game.turn.seat)!.hand.length;
      expect(handAfterDraw).toBeGreaterThan(0);
      await playWhatFits(mover);
      await mover.moveToSide(0, turn % 4);

      await until(waiter, (s) => currentGame(s)?.turn.number === number + 1, "the next turn");
      await until(mover, (s) => currentGame(s)?.turn.number === number + 1, "the next turn");
    }

    // Both players agree on the public table.
    const a = currentGame(host.getState())!;
    const b = currentGame(guest.getState())!;
    expect(b.scales).toEqual(a.scales);
    expect(b.dealer).toEqual(a.dealer);
    expect(b.turn).toEqual(a.turn);
    expect(b.boards.map((x) => [x.hand.length, x.side, x.personal])).toEqual(a.boards.map((x) => [x.hand.length, x.side, x.personal]));

    // Our event-built state equals the server's own view of it.
    // (The server may give the same turn deadline 1 ms apart in two messages.)
    for (const client of [host, guest]) {
      const built = currentGame(client.getState())!;
      await client.resync();
      const fresh = currentGame(client.getState())!;
      expect(Math.abs(fresh.turn.ends_at - built.turn.ends_at)).toBeLessThanOrEqual(5);
      expect({ ...fresh, turn: { ...fresh.turn, ends_at: 0 } }).toEqual({ ...built, turn: { ...built.turn, ends_at: 0 } });
    }

    await guest.leave();
    await until(host, (s) => s.status === "in_room" && s.room.seats[1] === null, "Bob's seat to empty");
    // The leave reply comes first; the socket closes with 1000 right after.
    await until(guest, () => guest.getStatus().state === "closed", "Bob's socket to close");
    expect(guest.getStatus()).toMatchObject({ state: "closed", reason: "left" });
    host.disconnect();
  });

  it("plays a bot: it is ready at once, takes its turns, and the table closes when you leave", { timeout: 30_000 }, async () => {
    const api = createApi(baseUrl);
    const alice = await api.createSession("Alice");
    const { invite_code } = await api.createRoom(alice.token, { turn_seconds: 60, bot: "rules" });

    const client = clientFor(alice, invite_code);
    client.connect();
    await until(client, (s) => s.status === "in_room", "Alice's welcome");
    const welcome = client.getState();
    if (welcome.status !== "in_room") throw new Error("unreachable");
    expect(welcome.you.seat).toBe(0);
    expect(welcome.room.settings).toMatchObject({ bot: "rules", visibility: "private" });
    expect(welcome.room.seats[1]).toMatchObject({ bot: "rules", ready: true, connected: true });

    await client.ready();
    await until(client, (s) => currentGame(s) !== null, "the game to start", 10_000);

    // Whoever starts, play until the bot has had a turn and it is ours again.
    const firstNumber = currentGame(client.getState())!.turn.number;
    for (;;) {
      const game = currentGame(client.getState())!;
      if (game.turn.seat === 0) {
        if (game.turn.number > firstNumber) break;
        await client.draw();
        await playWhatFits(client);
        await client.moveToSide(0, 0);
      }
      const number = currentGame(client.getState())!.turn.number;
      await until(client, (s) => (currentGame(s)?.turn.number ?? 0) > number, "the bot's turn to end", 15_000);
    }
    const game = currentGame(client.getState())!;
    expect(game.turn.seat).toBe(0);
    // The bot drew at the start of its turn.
    expect(boardOf(game, 1)!.hand.length).toBeGreaterThan(0);

    // Our event-built state equals the server's.
    const built = currentGame(client.getState())!;
    await client.resync();
    const fresh = currentGame(client.getState())!;
    expect({ ...fresh, turn: { ...fresh.turn, ends_at: 0 } }).toEqual({ ...built, turn: { ...built.turn, ends_at: 0 } });

    await client.leave();
    await until(client, () => client.getStatus().state === "closed", "the socket to close");
    // Nobody else can come in: the table is gone with its only person.
    await expect(api.previewInvite(invite_code, undefined, alice.token)).rejects.toThrow();
  });
});
