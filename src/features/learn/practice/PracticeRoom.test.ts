import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { boardOf, currentGame, turnStep, type Action, type RoomClient } from "../../../net";
import { legalMoves, type Source } from "../../game/rules/moves";
import { cards, shuffled } from "./cards";
import { OPPONENT, YOU } from "./PracticeGame";
import { PracticeRoom, type PracticeOptions } from "./PracticeRoom";

const PACE = 100;
const you = { hand: cards("As 2s 5h 8c 9d"), personal: cards("3h 7s") };

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

async function join(options: Partial<PracticeOptions> = {}) {
  const room = new PracticeRoom({ setup: { you }, paceMs: PACE, ...options });
  const client = room.createClient();
  client.connect();
  await vi.advanceTimersByTimeAsync(0);
  return { room, client };
}

function table(client: RoomClient) {
  const game = currentGame(client.getState());
  if (!game) throw new Error("not playing");
  return game;
}

/** Every move the rules helper offers you now, as the table would send them. */
function offered(client: RoomClient): Action[] {
  const game = table(client);
  const board = boardOf(game, YOU)!;
  const sources: Source[] = [
    ...board.hand.map((_, index): Source => ({ from: "hand", index })),
    { from: "personal" },
    ...board.side.map((_, stack): Source => ({ from: "side", stack })),
  ];
  return sources.flatMap((source) => legalMoves(game, board, source).map((move) => move.action));
}

describe("PracticeRoom", () => {
  it("starts on your turn, waiting for the draw", async () => {
    const { room, client } = await join();
    expect(client.getStatus()).toEqual({ state: "open" });
    expect(turnStep(client.getState())).toBe("draw");
    expect(table(client)).toEqual(room.view());
  });

  it("plays your moves, and refuses with the server's codes", async () => {
    const { client } = await join();
    await expect(client.openScale(0)).rejects.toMatchObject({ code: "invalid_move" });
    await client.draw();
    expect(turnStep(client.getState())).toBe("play");
    await client.openScale(0);
    await expect(client.playPersonal(0)).rejects.toMatchObject({ code: "invalid_move" });
    await client.playHand(0, 0);
    await client.playPersonal(0);
    expect(table(client).scales[0]?.cards).toEqual(cards("As 2s 3h"));
    expect(table(client).boards[YOU].personal.top).toEqual(cards("7s")[0]);
  });

  it("plays the opponent's script at its pace, then gives the turn back", async () => {
    const { client } = await join({
      setup: { you, opponent: { hand: cards("2h 6h 6c 6d 6s") } },
      opponentTurns: [[{ type: "play_hand", hand_idx: 0, scale_idx: 0 }, { type: "move_to_side", hand_idx: 0, stack_idx: 1 }]],
    });
    await client.draw();
    await client.openScale(0);
    await client.moveToSide(1, 0);
    expect(turnStep(client.getState())).toBe("wait");
    await expect(client.draw()).rejects.toMatchObject({ code: "not_your_turn" });

    await vi.advanceTimersByTimeAsync(PACE);
    expect(table(client).boards[OPPONENT].hand).toHaveLength(6);
    await vi.advanceTimersByTimeAsync(PACE);
    expect(table(client).scales[0]?.cards).toEqual(cards("As 2h"));
    await vi.advanceTimersByTimeAsync(PACE);
    expect(table(client).boards[OPPONENT].side[1]).toEqual(cards("6h"));
    expect(turnStep(client.getState())).toBe("draw");
  });

  it("has the opponent store a card when the script is out or can't be played", async () => {
    const { client } = await join({ opponentTurns: [[{ type: "play_personal", scale_idx: 7 }]] });
    for (let turn = 1; turn <= 2; turn++) {
      await client.draw();
      await client.moveToSide(0, 0);
      await vi.advanceTimersByTimeAsync(PACE * 2);
      expect(turnStep(client.getState())).toBe("draw");
      expect(table(client).boards[OPPONENT].side.flat()).toHaveLength(turn);
    }
  });

  it("goes on where it was after a disconnect, even in the opponent's turn", async () => {
    const { room, client } = await join();
    await client.draw();
    client.disconnect();
    client.connect();
    await vi.advanceTimersByTimeAsync(0);
    expect(table(client)).toEqual(room.view());

    await client.moveToSide(0, 0);
    await vi.advanceTimersByTimeAsync(PACE); // the opponent drew
    client.disconnect();
    await vi.advanceTimersByTimeAsync(PACE * 10);
    expect(room.view().turn.seat).toBe(OPPONENT);
    client.connect();
    await vi.advanceTimersByTimeAsync(PACE);
    expect(turnStep(client.getState())).toBe("draw");
    expect(table(client)).toEqual(room.view());
  });

  it("ends a won game in the lobby, also after a reconnect", async () => {
    const { client } = await join({ setup: { you: { hand: cards("As 2s 3s 4s"), personal: cards("5s") }, draw: cards("9h") } });
    await client.draw();
    await client.openScale(0);
    for (let i = 0; i < 3; i++) await client.playHand(0, 0);
    await client.playPersonal(0);
    await client.moveToSide(0, 0);
    const lobby = { room: { phase: "lobby", last_result: { winner: YOU, reason: "cleared" }, score: { wins: [1, 0] } } };
    expect(client.getState()).toMatchObject(lobby);
    await vi.advanceTimersByTimeAsync(PACE * 5);
    client.disconnect();
    client.connect();
    await vi.advanceTimersByTimeAsync(0);
    expect(client.getState()).toMatchObject(lobby);
  });

  it("answers leave by hanging up", async () => {
    const { client } = await join();
    await client.leave();
    await vi.advanceTimersByTimeAsync(0);
    expect(client.getStatus()).toMatchObject({ state: "closed", reason: "left" });
  });

  it.each([1, 2, 3])("keeps the client's table and the real one the same, through a long game (%i)", async (seed) => {
    // A full pile, so the game lasts long enough to finish scales.
    const personal = cards("6h 9s 4c Kd 10h Jc 7d 3s Qh 8s 5c Ks 2d");
    const { room, client } = await join({ setup: { you: { ...you, personal } } });
    let completed = 0;
    client.onEvent((event) => {
      if (event.type === "scale_completed") completed += 1;
    });
    for (let i = 0; i < 1000 && currentGame(client.getState()); i++) {
      if (turnStep(client.getState()) === "draw") await client.draw();
      const actions = offered(client);
      const onScale = actions.filter((a) => a.type !== "move_to_side");
      // The table must never offer a move that is then refused.
      await client.play(shuffled(onScale.length > 0 ? onScale : actions, seed * 1000 + i)[0]);
      if (!currentGame(client.getState())) break;
      expect(table(client)).toEqual(room.view());
      // Until it's your turn again: the opponent may have more to do.
      for (let wait = 0; wait < 200 && turnStep(client.getState()) === "wait" && currentGame(client.getState()); wait++) {
        await vi.advanceTimersByTimeAsync(PACE);
      }
      if (!currentGame(client.getState())) break;
      expect(table(client)).toEqual(room.view());
    }
    expect(completed).toBeGreaterThan(0);
    // It always comes to an end, even if the deck runs out.
    expect(client.getState()).toMatchObject({ room: { phase: "lobby" } });
  });
});
