import { createBrowserRouter, Navigate } from "react-router-dom";
import HomePage from "../features/home/HomePage";
import TablePage from "../features/table/TablePage";
import DebugPage from "../features/debug/DebugPage";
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
      { path: "/", element: <HomePage /> },
      { path: "/join", element: <Navigate to="/" replace /> },
      { path: "/table/:code", element: <TablePage /> },
      // The invite preview comes in the next PR.
      { path: "/join/:code", element: <ComingSoonPage title="nav.play" /> },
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
