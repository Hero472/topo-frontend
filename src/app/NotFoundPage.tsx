import { Link } from "react-router-dom";
import { usePageTitle } from "../shared/hooks/usePageTitle";
import { t, useLanguage } from "../shared/i18n";
import { buttonClasses, Card, CardHeader, Page } from "../shared/ui";
import { paths } from "./paths";

/** Any address the site doesn't have. */
export default function NotFoundPage() {
  useLanguage();
  usePageTitle(t("notFound.title"));

  return (
    <Page>
      {/* The server answers 200 for every address, so this is what keeps it out of search engines. */}
      <meta name="robots" content="noindex" />
      <Card padding="lg" className="items-center text-center">
        <CardHeader icon="404" title={t("notFound.title")} subtitle={t("notFound.text")} />
        <Link to={paths.home} className={buttonClasses({ variant: "primary", size: "lg", fullWidth: true })}>
          {t("notFound.cta")}
        </Link>
      </Card>
    </Page>
  );
}
