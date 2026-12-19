import type { BoardView } from "../../../net";
import { t } from "../../../shared/i18n";
import { cn } from "../../../shared/lib/cn";
import type { CardSize } from "../cards/cardWidth";
import { HandFan, SquarePile, StackFan } from "../piles";
import { personalPile } from "../piles/personalPile";

interface Props {
  board: BoardView;
  /** Ids for the piles: "" for you, "opponent-" across the table. */
  idPrefix: string;
  /** Side stacks and personal pile. */
  size: CardSize;
  handSize: CardSize;
  /** The opponent's hand sits beyond their stacks, at the top; yours sits in front of you. */
  handAbove?: boolean;
  className?: string;
  /** A side stack (from 0) was tapped to see all its cards. */
  onOpenStack?: (stack: number) => void;
}

/**
 * One player's side of the table, as it lies in front of them: the four
 * side stacks fanned so every card shows, the personal pile to their
 * right, and the hand.
 */
export function BoardSide({ board, idPrefix, size, handSize, handAbove = false, className, onOpenStack }: Readonly<Props>) {
  const hand = (
    <HandFan cards={board.hand} stackId={`${idPrefix}hand`} emptyLabel={t("board.noCards")} size={handSize} />
  );

  return (
    <section className={cn(
        "flex flex-col items-center justify-center gap-1 sm:gap-2",
        // Where height is scarce the hand lies to the right instead.
        handAbove
          ? "beside-far:flex-row-reverse beside-far:items-start beside-far:gap-3 beside:gap-6 flat:gap-3"
          : "beside:flex-row beside:items-end beside:gap-6 flat:gap-3",
        className,
      )}>
      {handAbove && hand}
      <div className="flex shrink-0 items-start justify-center gap-3 sm:gap-6 flat:gap-3">
        <div className="flex items-start gap-1 sm:gap-2">
          {board.side.map((stack, index) => (
            <StackFan
              key={index}
              cards={stack}
              stackId={`${idPrefix}side-${index + 1}`}
              emptyLabel={t("board.side")}
              onOpen={onOpenStack && (() => onOpenStack(index))}
              size={size}
            />
          ))}
        </div>
        <SquarePile
          {...personalPile(board)}
          count={board.personal.count}
          stackId={`${idPrefix}personal`}
          emptyLabel={t("board.personal")}
          pickable
          size={size}
        />
      </div>
      {!handAbove && hand}
    </section>
  );
}
