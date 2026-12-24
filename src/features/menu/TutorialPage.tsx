import { Link, useNavigate } from "react-router-dom";
import { paths } from "../../app/paths";
import { t, useLanguage } from "../../shared/i18n";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { nextLesson } from "../learn/lessons";
import { loadFinished } from "../learn/progress";
import { Button, buttonClasses, Card, ChevronLeftIcon, Page } from "../../shared/ui";

export default function TutorialPage() {
  const navigate = useNavigate();
  useLanguage();
  usePageTitle(t("nav.learn"));

  return (
    <Page width="lg" center={false}>
      <Card padding="lg">
        
        {/* Header with Back Button and Title */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 pb-6 border-b border-border-primary">
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronLeftIcon />}
            onClick={() => navigate("/")}
            className="self-start -ml-2"
          >
            {t("common.back")}
          </Button>
          
          <h1 className="text-2xl md:text-3xl font-bold text-foreground-primary">
            {t("tutorial.title")}
          </h1>
          <Link to={paths.lesson(nextLesson(loadFinished()).id)} className={buttonClasses({ variant: "primary", className: "sm:ml-auto" })}>
            {t("learn.play")}
          </Link>
        </div>

        {/* Main Content Area */}
        <div className="space-y-10 text-foreground-secondary [&_p]:leading-relaxed [&_p]:mb-3">
          
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground-primary">
              1. {t("tutorial.objective.title")}
            </h2>
            <p>{t("tutorial.objective.text")}</p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground-primary">
              2. {t("tutorial.board.title")}
            </h2>

            <h3 className="text-lg font-medium text-foreground-primary mt-4">
              {t("tutorial.board.central")}
            </h3>
            <p>{t("tutorial.board.centralText")}</p>

            <h3 className="text-lg font-medium text-foreground-primary mt-4">
              {t("tutorial.board.side")}
            </h3>
            <p>{t("tutorial.board.sideText")}</p>

            <h3 className="text-lg font-medium text-foreground-primary mt-4">
              {t("tutorial.board.personal")}
            </h3>
            <p>{t("tutorial.board.personalText")}</p>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground-primary">
              3. {t("tutorial.howToPlay.title")}
            </h2>
            <ol className="list-decimal list-inside space-y-2 marker:text-brand-primary marker:font-bold pl-1">
              <li>{t("tutorial.howToPlay.step1")}</li>
              <li>{t("tutorial.howToPlay.step2")}</li>
              <li>{t("tutorial.howToPlay.step3")}</li>
              <li>{t("tutorial.howToPlay.step4")}</li>
            </ol>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground-primary">
              4. {t("tutorial.scales.title")}
            </h2>
            <p>{t("tutorial.scales.text")}</p>

            {/* Code/Example Block */}
            <div className="bg-background-tertiary border border-border-primary rounded-lg p-4 font-mono text-sm text-foreground-primary whitespace-pre-line my-4">
              {t("tutorial.scales.example")}
            </div>

            <p>{t("tutorial.scales.ace")}</p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground-primary">
              5. {t("tutorial.king.title")}
            </h2>
            <p>{t("tutorial.king.text")}</p>
            <p>{t("tutorial.king.cannotStart")}</p>
            <p>{t("tutorial.king.noDoubleKing")}</p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground-primary">
              6. {t("tutorial.turn.title")}
            </h2>
            <p>{t("tutorial.turn.text")}</p>
            <p>{t("tutorial.turn.ending")}</p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground-primary">
              7. {t("tutorial.winning.title")}
            </h2>
            <p>{t("tutorial.winning.text")}</p>
          </section>

        </div>
      </Card>
    </Page>
  );
}