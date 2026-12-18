import { useNavigate } from "react-router-dom";
import { t, useLanguage } from "../../shared/i18n";
import { Badge, Button, Card, CardFooter, CardHeader, Page } from "../../shared/ui";
import { NameEditor } from "../player/NameEditor";
import { TurnTimePicker } from "../player/TurnTimePicker";
import { useTurnSeconds } from "../player/turnTime";

export default function MainMenuPage() {
  const navigate = useNavigate();
  const [turnSeconds, setTurnSeconds] = useTurnSeconds();
  useLanguage();

  const GameLogoIcon = (
    <svg 
      viewBox="0 0 24 24" 
      fill="currentColor" 
      className="w-8 h-8 text-brand-primary"
      aria-hidden="true"
    >
      <path d="M12 2C9 2 7 4.5 7 7c0 1.5.5 2.5 1.5 3.5C7 11.5 5 13 5 15c0 2.5 2 4.5 4.5 4.5 1.5 0 2.5-.5 3.5-1.5 1 1 2 1.5 3.5 1.5 2.5 0 4.5-2 4.5-4.5 0-2-2-3.5-3.5-4.5 1-1 1.5-2 1.5-3.5 0-2.5-2-5-5-5zm0 18v2" />
    </svg>
  );

  return (
    <Page>
      <Card>
        
        {/* Header with Logo, Title, Subtitle, and Language Selector */}
        <CardHeader 
          icon={GameLogoIcon}
          title={t("menu.title")}
          subtitle={t("menu.subtitle")}
        />

        <div className="mb-6 flex flex-col gap-4">
          <NameEditor />
          <TurnTimePicker value={turnSeconds} onChange={setTurnSeconds} />
        </div>

        {/* Main Action Buttons */}
        <div className="flex flex-col gap-3">
          <Button 
            fullWidth 
            variant="primary" 
            size="lg"
            onClick={() => navigate("/join")}
          >
            {t("menu.multiplayer")}
          </Button>

          <Button fullWidth variant="secondary" size="lg" disabled>
            {t("menu.playCpu")}
            {/* Using the Badge component for the "Coming Soon" tag! */}
            <Badge tone="warning" className="ml-2">
              {t("menu.comingSoon")}
            </Badge>
          </Button>

          <Button 
            fullWidth 
            variant="secondary" 
            size="lg" 
            onClick={() => navigate("/learn")}
          >
            {t("menu.tutorial")}
          </Button>
        </div>

        {/* Footer with Version Info */}
        <CardFooter className="justify-center text-sm text-foreground-tertiary">
          {/* A little green dot to show it's an active build */}
          <span className="w-2 h-2 rounded-full bg-state-success mr-2" />
          {t("menu.version")} 0.5.0
        </CardFooter>

      </Card>
    </Page>
  );
}