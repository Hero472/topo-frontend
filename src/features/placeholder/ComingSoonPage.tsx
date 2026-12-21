import { Link } from "react-router-dom";
import { t, useLanguage, type TranslationKeys } from "../../shared/i18n";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { buttonClasses, Card, CardHeader, Page } from "../../shared/ui";

/** Stands in for sections that need player accounts (friends, leaderboard, profile). */
export default function ComingSoonPage({ title }: Readonly<{ title: TranslationKeys }>) {
  useLanguage();
  usePageTitle(t(title));

  return (
    <Page>
      <Card padding="lg" className="items-center text-center">
        <CardHeader icon="♣" title={t(title)} subtitle={t("comingSoon.text")} />
        <Link to="/" className={buttonClasses({ variant: "primary", size: "lg", fullWidth: true })}>
          {t("comingSoon.cta")}
        </Link>
      </Card>
    </Page>
  );
}
