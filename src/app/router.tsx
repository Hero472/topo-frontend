import { createBrowserRouter, Navigate } from "react-router-dom";
import MainMenuPage from "../features/menu/MainMenuPage";
import DebugPage from "../features/debug/DebugPage";
import CreateGamePage from "../features/menu/CreateGamePage";
import { JoinPage } from "../features/menu/JoinPage";
import GameSession from "../features/room/GameSession";
import TutorialPage from "../features/menu/TutorialPage";
import ComingSoonPage from "../features/placeholder/ComingSoonPage";
import AppShell from "./shell/AppShell";
import GameShell from "./shell/GameShell";

export const router = createBrowserRouter([
  {
    // Menus, learning and (later) account pages: sidebar or bottom tabs.
    element: <AppShell />,
    children: [
      { path: "/", element: <MainMenuPage /> },
      { path: "/join", element: <CreateGamePage /> },
      { path: "/game/:gameId/join", element: <JoinPage /> },
      { path: "/learn", element: <TutorialPage /> },
      { path: "/tutorial", element: <Navigate to="/learn" replace /> },
      { path: "/friends", element: <ComingSoonPage title="nav.friends" /> },
      { path: "/leaderboard", element: <ComingSoonPage title="nav.leaderboard" /> },
      { path: "/profile", element: <ComingSoonPage title="nav.profile" /> },
      { path: "/debug", element: <DebugPage /> },
    ],
  },
  {
    // Inside a room: the table takes the screen.
    element: <GameShell />,
    children: [{ path: "/game/:gameId/*", element: <GameSession /> }],
  },
]);
