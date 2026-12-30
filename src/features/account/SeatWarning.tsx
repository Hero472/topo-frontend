import { Link } from "react-router-dom";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { Alert } from "../../shared/ui";
import { useHeldSeat } from "../home/useHeldSeat";

/** A seat belongs to who you are now, so logging in or out gives it up: say so before. */
export function SeatWarning() {
  useLanguage();
  const code = useHeldSeat();
  if (!code) return null;

  return (
    <Alert tone="warning">
      {t("account.seat")}{" "}
      <Link to={paths.table(code)} className="font-semibold underline">
        {t("account.seatLink")}
      </Link>
    </Alert>
  );
}
