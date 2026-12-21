import { useRouteError } from "react-router-dom";
import { usePageTitle } from "../shared/hooks/usePageTitle";
import { t, useLanguage } from "../shared/i18n";
import { Button, buttonClasses, Card, CardHeader, Page } from "../shared/ui";
import { paths } from "./paths";

/** Takes the whole screen when a page crashes. Both ways out load the site again, so nothing broken stays. */
export default function ErrorPage() {
  const error = useRouteError();
  useLanguage();
  usePageTitle(t("crash.title"));

  return (
    <main className="flex min-h-dvh flex-col p-4">
      <Page>
        <Card padding="lg" className="items-center text-center" role="alert">
          <CardHeader icon="♠" title={t("crash.title")} subtitle={t("crash.text")} />
          <div className="flex w-full flex-col gap-3">
            <Button variant="primary" size="lg" fullWidth onClick={() => window.location.reload()}>
              {t("crash.reload")}
            </Button>
            <a href={paths.home} className={buttonClasses({ size: "lg", fullWidth: true })}>
              {t("crash.home")}
            </a>
          </div>
          {/* For a screenshot: the one clue we get about what happened. */}
          <details className="w-full text-sm text-foreground-tertiary">
            <summary className="cursor-pointer py-2">{t("crash.details")}</summary>
            <p className="font-mono text-xs break-words">{String(error)}</p>
          </details>
        </Card>
      </Page>
    </main>
  );
}
