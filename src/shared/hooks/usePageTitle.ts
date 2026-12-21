import { useEffect } from "react";
import { t } from "../i18n";

/** Names the browser tab "title · Topo", or with the site's own title if there is none. */
export function usePageTitle(title?: string): void {
  const siteTitle = t("site.title");
  useEffect(() => {
    document.title = title ? `${title} · Topo` : siteTitle;
    return () => {
      document.title = siteTitle;
    };
  }, [title, siteTitle]);
}
