/**
 * Protocol v1: everything the app needs to talk to the Topo backend.
 *
 *   HTTP     createApi(), withSession(api, token => api.createRoom(token, {...}))
 *   Accounts createAuthApi(), logged in by a cookie the page can't read
 *   Profile  createProfileApi(), your own statistics, with the same cookie
 *   Room     <RoomProvider inviteCode inviteKey> + useRoom / useRoomActions /
 *            useConnectionStatus / useRoomEvent, or RoomClient without React
 *   Helpers  selectors (isMyTurn, turnStep, msUntil, ...) and rules (scaleAccepts)
 */
export type * from "./bindings";
export { ApiError, createApi, type CreatedRoom, type QuickMatch, type ServerHealth, type Session, type SettingsInput, type TopoApi } from "./api";
export { createAuthApi, type AuthApi, type Registration, type User } from "./auth";
export { createProfileApi, type ProfileApi } from "./profile";
export { ensureSession, loadSession, renewSession, restartSession, savedName, setPlayerName, withSession } from "./session";
export { closePolicy, type CloseReason } from "./closeCodes";
export { RequestError, type ConnectionStatus } from "./RoomConnection";
export { RoomClient, type RoomClientOptions } from "./RoomClient";
export { initialRoomState, roomReducer, type InRoom, type RoomState } from "./roomReducer";
export * from "./selectors";
export * from "./rules";
export { RoomProvider } from "./react/RoomProvider";
export { useConnectionStatus, useRoom, useRoomActions, useRoomClient, useRoomEvent } from "./react/hooks";
