import { createBrowserRouter, Navigate } from "react-router-dom";
import HomePage from "../features/home/HomePage";
import TablePage from "../features/table/TablePage";
import InvitePage from "../features/invite/InvitePage";
import DebugPage from "../features/debug/DebugPage";
import DebugTable from "../features/debug/DebugTable";
import LearnPage from "../features/learn/LearnPage";
import LessonPage from "../features/learn/LessonPage";
import ForgotPasswordPage from "../features/account/ForgotPasswordPage";
import LoginPage from "../features/account/LoginPage";
import ProfilePage from "../features/account/ProfilePage";
import RegisterPage from "../features/account/RegisterPage";
import ResetPasswordPage from "../features/account/ResetPasswordPage";
import VerifyEmailPage from "../features/account/VerifyEmailPage";
import ComingSoonPage from "../features/placeholder/ComingSoonPage";
import ErrorPage from "./ErrorPage";
import NotFoundPage from "./NotFoundPage";
import AppShell from "./shell/AppShell";
import GameShell from "./shell/GameShell";

/** Try-outs for developing; they are not part of the published site. */
const dev = import.meta.env.DEV;

export const router = createBrowserRouter([
  {
    // Menus, learning and account pages: sidebar or bottom tabs.
    element: <AppShell />,
    errorElement: <ErrorPage />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/join", element: <Navigate to="/" replace /> },
      { path: "/join/:code", element: <InvitePage /> },
      { path: "/learn", element: <LearnPage /> },
      { path: "/tutorial", element: <Navigate to="/learn" replace /> },
      { path: "/friends", element: <ComingSoonPage title="nav.friends" /> },
      { path: "/leaderboard", element: <ComingSoonPage title="nav.leaderboard" /> },
      { path: "/profile", element: <ProfilePage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/verify-email", element: <VerifyEmailPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/reset-password", element: <ResetPasswordPage /> },
      ...(dev ? [{ path: "/debug", element: <DebugPage /> }] : []),
      // Links from the old app: those games no longer exist.
      { path: "/game/*", element: <Navigate to="/" replace /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
  {
    // A room, lobby and table, or a lesson at the table: the whole screen on phones, the icon rail on desktop.
    element: <GameShell />,
    errorElement: <ErrorPage />,
    children: [
      { path: "/table/:code", element: <TablePage /> },
      { path: "/learn/:lesson", element: <LessonPage /> },
      ...(dev ? [{ path: "/debug/table", element: <DebugTable /> }] : []),
    ],
  },
]);
