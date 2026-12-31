import { t } from "../../shared/i18n";
import { Button, Modal } from "../../shared/ui";
import { CardRow } from "./CardRow";
import { Rex } from "./Rex";
import { RuleLines } from "./RuleLines";
import type { Rule } from "./rules";

interface Props {
  rule: Rule;
  open: boolean;
  onClose: () => void;
}

/** What a lesson is about, explained in full before you play it. */
export function RuleCard({ rule, open, onClose }: Readonly<Props>) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t(rule.title)}
      footer={
        <Button variant="primary" onClick={onClose}>
          {t("learn.gotIt")}
        </Button>
      }
    >
      <div className="mb-4 flex items-center justify-center gap-6 flat:hidden">
        <Rex className="size-16 shrink-0" />
        <CardRow cards={rule.picture} width={48} className="py-1" />
      </div>
      <RuleLines rule={rule} />
    </Modal>
  );
}
