import { createContext } from "react";
import type { RoomClient } from "../RoomClient";

export const RoomContext = createContext<RoomClient | null>(null);
