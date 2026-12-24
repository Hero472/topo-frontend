import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { ChevronDownIcon, GlobeIcon } from "../ui";
import { setLanguage, useLanguage, type Language } from "./index.ts";

const languages: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "pt", label: "Português" },
];

interface Props {
  /** Open upwards, where there is no room (or something to cover) below. */
  up?: boolean;
}

/**
 * Picks the language, and only that: the page stays as it is. A menu of our
 * own, not a native <select>: some browsers pass the click on a native option
 * on to whatever is behind the list, such as a link to another page.
 */
export default function LanguageSelector({ up = false }: Readonly<Props>) {
  const current = useLanguage();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // The arrow keys start from the current language.
    root.current?.querySelector<HTMLElement>("[aria-checked=true]")?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return;
    if (event.key === "Escape") return close();
    if (event.key === "Tab") return setOpen(false);
    const items = [...(root.current?.querySelectorAll<HTMLElement>("[role=menuitemradio]") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    items.at(to % items.length)?.focus();
  };

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        aria-label={`Language: ${languages.find((l) => l.value === current)?.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-9 w-full min-w-40 cursor-pointer items-center gap-2.5 rounded-xl border border-border-secondary bg-background-sunken px-3 text-base text-foreground-primary pointer-coarse:h-touch",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
        )}
      >
        <GlobeIcon className="text-foreground-tertiary" />
        <span className="flex-1 text-left">{languages.find((l) => l.value === current)?.label}</span>
        <ChevronDownIcon className={cn("text-foreground-tertiary transition-transform motion-reduce:transition-none", open !== up && "rotate-180")} />
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Language"
          className={cn(
            "absolute inset-x-0 z-50 flex flex-col gap-0.5 rounded-xl border border-border-secondary bg-background-secondary p-1 shadow-lg",
            up ? "bottom-full mb-1.5" : "top-full mt-1.5",
          )}
        >
          {languages.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={value === current}
              tabIndex={-1}
              lang={value}
              onClick={() => {
                setLanguage(value);
                close();
              }}
              className={cn(
                "min-h-9 cursor-pointer rounded-lg px-3 text-left text-base pointer-coarse:min-h-touch",
                "hover:bg-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-primary",
                value === current ? "bg-brand-tertiary font-semibold text-brand-secondary" : "text-foreground-primary",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
