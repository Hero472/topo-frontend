import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { parseInvite, paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { Button, Card, Input } from "../../shared/ui";

/** A code or a pasted invite link: opens the invite preview. */
export function JoinCodeForm() {
  useLanguage();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const invite = parseInvite(text);
    if (!invite) {
      setError(t("home.join.invalid"));
      return;
    }
    navigate(paths.invite(invite.code, invite.key));
  };

  return (
    <Card>
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Input
          label={t("home.join.label")}
          placeholder={t("home.join.placeholder")}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
          error={error}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          className="sm:flex-1"
        />
        <Button type="submit" variant="ghost" className="sm:mt-7">
          {t("home.join.button")}
        </Button>
      </form>
    </Card>
  );
}
