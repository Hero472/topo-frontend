import type { DealerView, Scale } from "../../../net";
import { t } from "../../../shared/i18n";
import { SquarePile, StackFan } from "../piles";
import { EmptySlot } from "../piles/parts";
import { ScaleManager } from "../rules/ScaleManager";

interface Props {
  scales: (Scale | null)[];
  dealer: DealerView;
  /** A scale (from 0) was tapped to see all its cards. */
  onOpenScale?: (index: number) => void;
}

/**
 * The middle of the table: the scales, every card showing, four to a row
 * on phones and all eight in one from desktop up; then the draw pile and
 * the discard pile, which the server doesn't send yet.
 */
export default function CenterBoard({ scales, dealer, onOpenScale }: Readonly<Props>) {
  // Face down: the preview only shows which deck each next card is from, nearest first.
  const [next, ...after] = dealer.preview;

  return (
    <section className="flex w-full items-start justify-center gap-3 sm:gap-6 flat:gap-3">
      <div className="grid grid-cols-[repeat(4,auto)] justify-center gap-1.5 sm:gap-2 lg:grid-cols-[repeat(8,auto)] flat:grid-cols-[repeat(4,auto)]">
        {ScaleManager.visibleScaleIndices(scales).map((index) => (
          <StackFan
            key={index}
            cards={scales[index]?.cards ?? []}
            stackId={`center-${index + 1}`}
            emptyLabel={t("board.scale")}
            size="sm"
            spread={160}
            scale
            onOpen={onOpenScale && (() => onOpenScale(index))}
          />
        ))}
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:flex-row flat:flex-col">
        <SquarePile
          top={dealer.count > 0 && next ? { deck: next } : null}
          under={after}
          count={dealer.count}
          stackId="draw"
          emptyLabel={t("board.draw")}
          size="sm"
        />
        <EmptySlot label={t("board.discard")} size="sm" />
      </div>
    </section>
  );
}
