import { discardOf, type DealerView, type Scale } from "../../../net";
import { t } from "../../../shared/i18n";
import { DiscardPile, ScalePile, SquarePile } from "../piles";
import { ScaleManager } from "../rules/ScaleManager";

interface Props {
  scales: (Scale | null)[];
  dealer: DealerView;
  /** A scale (from 0) was tapped to see all its cards. */
  onOpenScale?: (index: number) => void;
  /** The discard pile was tapped to see all its cards. */
  onOpenDiscard?: () => void;
}

/**
 * The middle of the table: the scales, squared up, four to a row
 * on phones and all eight in one from desktop up; then the draw pile and
 * the discard pile, where finished scales go.
 */
export default function CenterBoard({ scales, dealer, onOpenScale, onOpenDiscard }: Readonly<Props>) {
  // Face down: the preview only shows which deck each next card is from, nearest first.
  const [next, ...after] = dealer.preview;

  return (
    <section className="flex w-full items-start justify-center gap-3 sm:gap-6 flat:gap-3">
      <div className="grid grid-cols-[repeat(4,auto)] justify-center gap-1.5 sm:gap-2 lg:grid-cols-[repeat(8,auto)] flat:grid-cols-[repeat(4,auto)]">
        {ScaleManager.visibleScaleIndices(scales).map((index) => (
          <ScalePile
            key={index}
            cards={scales[index]?.cards ?? []}
            stackId={`center-${index + 1}`}
            emptyLabel={t("board.scale")}
            size="sm"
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
        <DiscardPile cards={discardOf(dealer)} size="sm" onOpen={onOpenDiscard} />
      </div>
    </section>
  );
}
