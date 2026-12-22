import type { ReactNode } from "react";
import type { GameResult, Score, SeatView } from "../../net";
import { t } from "../../shared/i18n";
import { TrophyIcon } from "../../shared/ui";
import { formatDuration } from "./result";
import { Screen } from "./Screen";
import { seatName } from "./seatName";

interface Props {
  result: GameResult;
  score: Score;
  seats: (SeatView | null)[];
  /** Your seat, or null when watching. */
  you: number | null;
  /** What to do next: rematch, wait, leave. */
  children: ReactNode;
}

/** How the game ended: who won and why, the score so far, and the numbers. */
export function ResultScreen({ result, score, seats, you, children }: Readonly<Props>) {
  const left = you ?? 0;
  const right = 1 - left;
  const name = (seat: number) => seatName(seats[seat]) ?? t("table.result.gone");

  let title: string;
  if (result.winner === null) title = t("table.result.draw");
  else if (you === null) title = `${t("table.result.winner")} ${name(result.winner)}`;
  else title = t(result.winner === you ? "table.result.won" : "table.result.lost");

  const rows: [string, number, number][] = [
    [t("table.result.cardsPlayed"), result.players[left].cards_played, result.players[right].cards_played],
    [t("table.result.cardsLeft"), result.players[left].cards_left, result.players[right].cards_left],
  ];

  return (
    <Screen soft title={title} subtitle={t(`table.result.reason.${result.reason}`)} icon={result.winner !== null && (you === null || result.winner === you) && <TrophyIcon aria-hidden="true" />}>
      <table className="w-full table-fixed text-center tabular-nums">
        <thead>
          <tr className="text-foreground-primary">
            <th scope="col" className="truncate pb-1 text-sm font-semibold sm:text-base">{name(left)}</th>
            <td className="w-3/10" />
            <th scope="col" className="truncate pb-1 text-sm font-semibold sm:text-base">{name(right)}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="pb-3 font-display text-5xl text-foreground-primary">{score.wins[left]}</td>
            <th scope="row" className="pb-3 text-sm font-normal text-foreground-tertiary">
              {t("table.result.score")}
              {score.draws > 0 && <span className="block">{`${t("table.result.draws")} ${score.draws}`}</span>}
            </th>
            <td className="pb-3 font-display text-5xl text-foreground-primary">{score.wins[right]}</td>
          </tr>
          {rows.map(([label, mine, theirs]) => (
            <tr key={label} className="border-t border-border-primary">
              <td className="py-2 font-semibold text-foreground-primary">{mine}</td>
              <th scope="row" className="py-2 text-sm font-normal text-foreground-tertiary">{label}</th>
              <td className="py-2 font-semibold text-foreground-primary">{theirs}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-center text-sm text-foreground-tertiary">
        {`${t("table.result.turns")} ${result.turns} · ${t("table.result.time")} ${formatDuration(result.duration_ms)}`}
      </p>
      {children}
    </Screen>
  );
}
