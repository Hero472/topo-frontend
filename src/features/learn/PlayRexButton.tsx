import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { paths } from "../../app/paths";
import { t } from "../../shared/i18n";
import { Button, type ButtonProps } from "../../shared/ui";
import { openBotTable } from "../home/openBotTable";
import { useTurnSeconds } from "../player/turnTime";

interface Props extends Pick<ButtonProps, "size" | "className"> {
  onFailed: () => void;
}

/** From the lessons to a real game against Rex, in one tap. */
export function PlayRexButton({ onFailed, ...rest }: Readonly<Props>) {
  const navigate = useNavigate();
  const [turnSeconds] = useTurnSeconds();
  const [busy, setBusy] = useState(false);

  const play = async () => {
    setBusy(true);
    try {
      navigate(paths.table(await openBotTable("rex", turnSeconds)));
    } catch {
      setBusy(false);
      onFailed();
    }
  };

  return (
    <Button variant="primary" loading={busy} onClick={play} {...rest}>
      {t("learn.playRex")}
    </Button>
  );
}
