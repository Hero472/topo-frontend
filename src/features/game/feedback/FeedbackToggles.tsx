import { t } from "../../../shared/i18n";
import { IconButton, SoundIcon, SoundOffIcon, VibrateIcon, VibrateOffIcon } from "../../../shared/ui";
import { feedback, unlockAudio } from "./feedback";
import { canVibrate, useFeedbackSettings } from "./settings";

/** Turns the table's sounds on and off, and its vibration where the device has it. */
export function FeedbackToggles() {
  const { sound, vibration, toggle } = useFeedbackSettings();

  const change = (which: "sound" | "vibration") => {
    toggle(which);
    unlockAudio();
    feedback("place"); // so you notice it is on
  };

  return (
    <div className="flex">
      <IconButton aria-label={t("table.feedback.sound")} aria-pressed={sound} icon={sound ? <SoundIcon /> : <SoundOffIcon />} onClick={() => change("sound")} />
      {canVibrate() && (
        <IconButton
          aria-label={t("table.feedback.vibration")}
          aria-pressed={vibration}
          icon={vibration ? <VibrateIcon /> : <VibrateOffIcon />}
          onClick={() => change("vibration")}
        />
      )}
    </div>
  );
}
