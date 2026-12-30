import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/** The `?token=…` of a link from an email. It is a secret, so it leaves the address bar and the history at once. */
export function useLinkToken(): string | null {
  const navigate = useNavigate();
  const { pathname, search, state } = useLocation();
  const [token] = useState(() => new URLSearchParams(search).get("token"));

  useEffect(() => {
    if (search) navigate(pathname, { replace: true, state });
  }, [navigate, pathname, search, state]);

  return token;
}
