import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { Button } from "../../shared/ui";

interface InvitePanelProps {
  code: string;
  /** The host's one-time key; without it the link only lets a friend knock. */
  inviteKey?: string;
}

/** The invite link with Copy, Share and a QR code, plus the bare code to read out. */
export function InvitePanel({ code, inviteKey }: Readonly<InvitePanelProps>) {
  useLanguage();
  const link = `${globalThis.location.origin}${paths.invite(code, inviteKey)}`;
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  useEffect(() => {
    let live = true;
    QRCode.toDataURL(link, { width: 176, margin: 1 }).then(
      (url) => live && setQr(url),
      () => live && setQr(""),
    );
    return () => {
      live = false;
    };
  }, [link]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (http, old browser): the link is selectable below.
    }
  };

  const share = () => {
    navigator.share({ title: "Topo", text: t("table.invite.shareText"), url: link }).catch(() => {});
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {qr && (
        <div className="rounded-2xl bg-card-face p-2.5">
          <img src={qr} alt={t("table.invite.qrAlt")} width={176} height={176} className="block" />
        </div>
      )}
      <p className="w-full truncate rounded-xl bg-background-tertiary px-3 py-2.5 text-center font-mono text-sm text-foreground-secondary select-all">
        {link}
      </p>
      <div className="grid w-full gap-2 sm:grid-cols-2">
        <Button variant="primary" onClick={copy} className={canShare ? "" : "sm:col-span-2"}>
          {copied ? t("table.invite.copied") : t("table.invite.copy")}
        </Button>
        {canShare && (
          <Button variant="secondary" onClick={share}>
            {t("table.invite.share")}
          </Button>
        )}
      </div>
      <p className="text-sm text-foreground-tertiary">
        {t("table.invite.orCode")} <span className="font-mono text-base font-bold tracking-widest text-foreground-primary uppercase">{code}</span>
      </p>
    </div>
  );
}
