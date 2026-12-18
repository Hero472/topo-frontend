import type { DealerView, Scale } from "../../../net";
import { t } from "../../../shared/i18n";
import { SquarePile, StackFan } from "../piles";
import type { CardDropEvent } from "../drag/useDropTarget";
import { ScaleManager } from "../rules/ScaleManager";

interface Props {
  scales: (Scale | null)[];
  dealer: DealerView;
  onDrop: (event: CardDropEvent) => void;
}

const CENTER_ALLOWED_SOURCES = ["hand", "personal", "side-1", "side-2", "side-3", "side-4"];

export default function CenterBoard({ scales, dealer, onDrop }: Readonly<Props>) {
  const stacks = scales.map((s) => s?.cards ?? []);
  const visibleIndices = ScaleManager.visibleScaleIndices(scales);

  // Face down: the preview only shows which deck each next card is from, nearest first.
  const [next, ...after] = dealer.preview;

  return (
    <section className="flex w-full items-start justify-center gap-2 p-1 sm:gap-4 sm:p-4">
      {/* Scales wrap onto a second row on narrow screens. */}
      <div className="flex min-w-0 flex-1 flex-wrap items-start justify-center gap-1.5 sm:gap-2">
        {visibleIndices.map((scaleIndex) => (
          <StackFan
            key={scaleIndex}
            cards={stacks[scaleIndex]}
            stackId={`center-${scaleIndex + 1}`}
            emptyLabel={t("board.scale")}
            small
            spread={160}
            onCardDrop={onDrop}
            allowedSourceIds={CENTER_ALLOWED_SOURCES}
          />
        ))}
      </div>

      <div className="shrink-0">
        <SquarePile
          top={dealer.count > 0 && next ? { deck: next } : null}
          under={after}
          count={dealer.count}
          stackId="draw"
          emptyLabel={t("board.draw")}
          small
          draggable
          onCardDrop={onDrop}
          allowedSourceIds={[]}
        />
      </div>
    </section>
  );
}
