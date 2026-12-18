import { createBrowserRouter } from "react-router-dom";
import MainMenuPage from "../features/menu/MainMenuPage";
import DebugPage from "../features/debug/DebugPage";
import CreateGamePage from "../features/menu/CreateGamePage";
import { JoinPage } from "../features/menu/JoinPage";
import GameSession from "../features/room/GameSession";
import TutorialPage from "../features/menu/TutorialPage";
import RootLayout from "./layouts/RootLayout";

export const router = createBrowserRouter([
  {
    // This is the new "Layout Route". It wraps everything in your Header/Theme logic.
    element: <RootLayout />,
    children: [
      { path: "/", element: <MainMenuPage /> },
      { path: "/join", element: <CreateGamePage /> },
      { path: "/game/:gameId/join", element: <JoinPage /> },
      { path: "/game/:gameId/*", element: <GameSession /> },
      { path: "/debug", element: <DebugPage /> },
      { path: "/tutorial", element: <TutorialPage /> },
      
      // Example of the NEW stuff: Using a Loader!
      // {
      //   path: "/game/:gameId",
      //   element: <GameSession />,
      //   loader: async ({ params }) => {
      //     // Fetch game data BEFORE the component renders!
      //     const res = await fetch(`/api/game/${params.gameId}`);
      //     return res.json();
      //   },
      //   // If the loader fails, it automatically goes here:
      //   errorElement: <div>Game not found!</div> 
      // }
    ],
  },
]);