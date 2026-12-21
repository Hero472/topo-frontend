import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { api } from "../../app/api";
import { keyFromHash } from "../../app/paths";
import { RoomProvider } from "../../net";
import { WaitingScreen } from "./WaitingScreen";

/** `/table/:code(#k=key)`: connects to the room for as long as the page is open. */
export default function TablePage() {
  const { code = "" } = useParams<{ code: string }>();
  const location = useLocation();
  // Read once: the key is used up on joining, and the hash is cleared after that.
  const [inviteKey] = useState(() => keyFromHash(location.hash));

  return (
    <RoomProvider key={code} inviteCode={code} inviteKey={inviteKey} api={api}>
      <WaitingScreen code={code} />
    </RoomProvider>
  );
}
