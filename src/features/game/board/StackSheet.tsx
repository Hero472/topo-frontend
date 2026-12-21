import type { Card } from "../../../net";
import { t } from "../../../shared/i18n";
import { Modal } from "../../../shared/ui";
import { cardKey } from "../cards/cardKey";
import PlayingCard from "./PlayingCard";

interface Props {
  /** The pile to show, its bottom card first; null keeps the sheet closed. */
  pile: { title: string; cards: Card[] } | null;
  onClose: () => void;
}

/** Every card of a pile, whole, side by side. Only for looking: nothing here moves. */
export function StackSheet({ pile, onClose }: Readonly<Props>) {
  return (
    <Modal open={pile !== null} onClose={onClose} title={pile?.title ?? ""}>
      {pile && (
        <>
          <p className="mb-3 text-sm text-foreground-tertiary">{t("board.stackOrder")}</p>
          <ol className="flex flex-wrap gap-2">
            {pile.cards.map((card, i) => (
              <li key={`${cardKey(card)}-${i}`}>
                <PlayingCard card={card} size="md" />
              </li>
            ))}
          </ol>
        </>
      )}
    </Modal>
  );
}
