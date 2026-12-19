import { createBrowserRouter, Navigate } from "react-router-dom";
import HomePage from "../features/home/HomePage";
import TablePage from "../features/table/TablePage";
import InvitePage from "../features/invite/InvitePage";
import DebugPage from "../features/debug/DebugPage";
import DebugTable from "../features/debug/DebugTable";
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
      { path: "/join/:code", element: <InvitePage /> },
      { path: "/learn", element: <TutorialPage /> },
      { path: "/tutorial", element: <Navigate to="/learn" replace /> },
      { path: "/friends", element: <ComingSoonPage title="nav.friends" /> },
      { path: "/leaderboard", element: <ComingSoonPage title="nav.leaderboard" /> },
      { path: "/profile", element: <ComingSoonPage title="nav.profile" /> },
      { path: "/debug", element: <DebugPage /> },
      // Links from the old app: those games no longer exist.
      { path: "/game/*", element: <Navigate to="/" replace /> },
    ],
  },
  {
    // A room, lobby and table: the whole screen on phones, the icon rail on desktop.
    element: <GameShell />,
    children: [
      { path: "/table/:code", element: <TablePage /> },
      { path: "/debug/table", element: <DebugTable /> },
    ],
  },
]);
