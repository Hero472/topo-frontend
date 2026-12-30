import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { paths } from "../../app/paths";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { t, useLanguage } from "../../shared/i18n";
import { Button, Card, CardHeader, Page, Spinner } from "../../shared/ui";
import { account, useAccount } from "./account";
import { needsToVerify } from "./accountRules";
import { whereFrom } from "./cameFrom";

/** The card every account page is. */
export function AccountCard({ title, subtitle, children }: Readonly<{ title: string; subtitle?: string; children?: ReactNode }>) {
  usePageTitle(title);
  return (
    <Page>
      <Card padding="lg">
        <CardHeader title={title} subtitle={subtitle} />
        <div className="flex flex-col gap-4">{children}</div>
      </Card>
    </Page>
  );
}

export function AccountLoading() {
  return (
    <Page className="items-center text-3xl text-brand-primary">
      <Spinner />
    </Page>
  );
}

export function AccountUnavailable() {
  useLanguage();
  return (
    <AccountCard title={t("account.unavailableTitle")} subtitle={t("account.unavailableText")}>
      <Button variant="primary" fullWidth onClick={() => void account.load()}>
        {t("account.retry")}
      </Button>
    </AccountCard>
  );
}

/** For pages to log in with: whoever is logged in, now or already, goes back to where they were. */
export function GuestOnly({ children }: Readonly<{ children: ReactNode }>) {
  const state = useAccount();
  const location = useLocation();
  if (state.status === "loading") return <AccountLoading />;
  if (state.status === "unavailable") return <AccountUnavailable />;
  if (state.status === "user") {
    // New here: the code is in their email by now. They can leave it for later.
    const verify = location.pathname === paths.register && needsToVerify(state.user);
    if (verify) return <Navigate to={paths.verifyEmail} state={location.state} replace />;
    return <Navigate to={whereFrom(location) ?? paths.profile} replace />;
  }
  return children;
}
