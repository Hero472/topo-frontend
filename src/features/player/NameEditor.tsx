import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../app/api";
import { ApiError } from "../../net";
import { t, useLanguage } from "../../shared/i18n";
import { Button, Input, PencilIcon } from "../../shared/ui";
import { checkName, loadPlayerName, NAME_MAX, renamePlayer, usePlayerName } from "./playerName";

/** "Playing as Alice ✎": the name everyone sees, editable in place. */
export function NameEditor() {
  useLanguage();
  const name = usePlayerName();
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // First visit: get a session so the guest name shows. Offline is fine: it says "Guest".
  useEffect(() => {
    if (name === null) loadPlayerName(api).catch(() => {});
  }, [name]);

  const close = () => {
    setDraft(null);
    setError("");
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (draft === null || saving) return;
    const problem = checkName(draft);
    if (problem) {
      setError(t(problem === "too_short" ? "player.errors.tooShort" : "player.errors.tooLong"));
      return;
    }
    if (draft.trim() === name) return close();

    setSaving(true);
    try {
      await renamePlayer(api, draft);
      close();
    } catch (failure) {
      const status = failure instanceof ApiError ? failure.status : 0;
      setError(t(status === 400 ? "player.errors.invalid" : status === 429 ? "player.errors.tooOften" : "player.errors.network"));
    } finally {
      setSaving(false);
    }
  };

  if (draft === null) {
    return (
      <div className="flex min-w-0 items-center gap-2">
        <span className="text-sm text-foreground-tertiary">{t("player.playingAs")}</span>
        <span className="truncate font-semibold text-foreground-primary">{name ?? t("nav.guest")}</span>
        <Button
          variant="ghost"
          size="sm"
          icon={<PencilIcon />}
          onClick={() => setDraft(name ?? "")}
          aria-label={t("player.edit")}
          className="px-2"
        />
      </div>
    );
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <Input
        label={t("player.nameLabel")}
        value={draft}
        maxLength={NAME_MAX + 5}
        autoFocus
        autoComplete="nickname"
        enterKeyHint="done"
        onChange={(e) => {
          setDraft(e.target.value);
          setError("");
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
        error={error}
        disabled={saving}
        className="sm:flex-1"
      />
      <div className="flex gap-2 sm:mt-7">
        <Button type="submit" variant="primary" loading={saving} className="flex-1 sm:flex-none">
          {t("player.save")}
        </Button>
        <Button type="button" variant="ghost" onClick={close} disabled={saving} className="flex-1 sm:flex-none">
          {t("player.cancel")}
        </Button>
      </div>
    </form>
  );
}
