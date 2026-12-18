import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { IconButton } from "./IconButton";
import { CloseIcon } from "./icons";

export interface ModalProps {
  open: boolean;
  /** Leave out to make the modal impossible to dismiss (no close button, Escape or backdrop). */
  onClose?: () => void;
  title: ReactNode;
  children?: ReactNode;
  /** Actions, laid out in a row (stacked on phones). */
  footer?: ReactNode;
  className?: string;
}

/**
 * A modal built on the native <dialog>: the browser handles focus trapping,
 * Escape and the top layer. On phones it slides up as a bottom sheet.
 */
export function Modal({ open, onClose, title, children, footer, className }: Readonly<ModalProps>) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        // Escape: let the parent decide, since it owns `open`.
        e.preventDefault();
        onClose?.();
      }}
      onClick={(e) => {
        // A click on the dialog element itself is a click on the backdrop.
        if (e.target === e.currentTarget) onClose?.();
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg flex-col overflow-hidden p-0 open:flex",
        "rounded-xl border border-border-primary bg-background-secondary text-foreground-secondary shadow-lg",
        "backdrop:bg-black/50 backdrop:backdrop-blur-sm",
        "open:animate-dialog-in motion-reduce:open:animate-none",
        // Phones: a sheet pinned to the bottom edge.
        "max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none max-sm:pb-[env(safe-area-inset-bottom)]",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-2 border-b border-border-primary py-2 pr-2 pl-5">
        <h2 id={titleId} className="py-2 text-lg font-semibold text-foreground-primary">
          {title}
        </h2>
        {onClose && <IconButton aria-label="Close" icon={<CloseIcon />} onClick={onClose} />}
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-4 leading-relaxed">{children}</div>

      {footer && (
        <footer className="flex flex-col-reverse gap-2 border-t border-border-primary bg-background-tertiary/50 px-5 py-4 sm:flex-row sm:justify-end">
          {footer}
        </footer>
      )}
    </dialog>
  );
}
