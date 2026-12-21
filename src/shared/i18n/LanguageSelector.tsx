import { setLanguage, useLanguage, type Language } from "./index.ts";
import { GlobeIcon, Select } from "../ui";

const languages: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "pt", label: "Português" },
];

export default function LanguageSelector() {
  const currentLanguage = useLanguage();

  return (
    <Select
      aria-label="Language"
      value={currentLanguage}
      onValueChange={(value) => setLanguage(value as Language)}
      options={languages}
      icon={<GlobeIcon />}
      className="w-auto"
      selectClassName="h-9 pointer-coarse:h-touch"
    />
  );
}
