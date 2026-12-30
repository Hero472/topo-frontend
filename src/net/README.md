# src/net: protocol v1

Everything the app needs to talk to the Topo backend
(spec: `topo/docs/PROTOCOL.md`). Import from `src/net`.

## HTTP

```ts
const api = createApi();                       // same origin; VITE_API_URL overrides
const { invite_code } = await withSession(api, (token) => api.createRoom(token, { turn_seconds: 60 }));
const preview = await api.previewInvite(code, key);
await setPlayerName(api, "Alice");
```

`withSession` uses the token saved on this device, and gets a new session
(keeping the name) if the server forgot it.

## A room, in React

```tsx
<RoomProvider inviteCode={code} inviteKey={key}>
  <Table />
</RoomProvider>

function Table() {
  const state = useRoom();                    // waiting | knocking | in_room
  const myTurn = useRoom(isMyTurn);           // select small things to re-render less
  const step = useRoom(turnStep);             // "draw" | "play" | "unknown" | "wait"
  const status = useConnectionStatus();       // connecting | open | reconnecting | closed (+ why)
  const { draw, playHand, moveToSide, chat } = useRoomActions();
  useRoomEvent((e) => { if (e.type === "reaction") showBubble(e); });

  const onDrop = (handIdx: number, scaleIdx: number) =>
    playHand(handIdx, scaleIdx).catch((error: RequestError) => toast(error.code));
}
```

Every action resolves when the server accepts it; by then the state already
shows its effect. It rejects with a `RequestError` whose `code` is the
server's (`not_your_turn`, `invalid_move`, ...) or `disconnected` / `timeout`.

Selectors take a time from the server and compare it to the server's clock,
not the device's: `msUntil(state, game.turn.ends_at)`.

Without React, `new RoomClient({ inviteCode })` has the same actions plus
`subscribe`, `getState`, `getStatus` and `onEvent`.

## Files

| File | What |
|---|---|
| `bindings/` | The backend's generated types. Don't edit: run `pnpm sync:protocol` |
| `fixtures/` | The backend's wire examples, used by the tests |
| `api.ts`, `session.ts` | REST calls; the saved token |
| `auth.ts` | Accounts: logging in, emails, Google |
| `RoomConnection.ts` | The socket: envelopes, `req_id` replies, reconnecting by close code |
| `roomReducer.ts` | Pure: state + event → state |
| `RoomClient.ts` | Connection + state + actions |
| `selectors.ts`, `rules.ts` | Questions about the state; the scale rule |
| `react/` | `RoomProvider` and the hooks |

## Tests

`pnpm test` runs everything against fakes and the backend's examples.
`e2e.test.ts` plays two turns against a real backend and checks that the state
built from events equals the server's own (a resync). It runs only when
`TOPO_E2E_URL` is set, e.g. `TOPO_E2E_URL=http://localhost:8080 pnpm test:e2e`.
