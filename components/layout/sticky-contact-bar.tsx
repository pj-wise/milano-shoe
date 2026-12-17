import { Navigation, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { business, directionsUrl, telHref } from "@/lib/business/facts";

/**
 * Mobile/tablet sticky Call / Directions bar. Respects the safe area; the body reserves
 * matching bottom padding (--sticky-bar-h) so it never covers content.
 */
export async function StickyContactBar() {
  const t = await getTranslations();
  return (
    <div
      className="on-dark fixed inset-x-0 bottom-0 z-40 border-t border-brass/40 bg-espresso text-parchment lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <nav aria-label={t("a11y.quickContact")} className="grid h-16 grid-cols-2">
        <a
          href={telHref}
          className="flex items-center justify-center gap-2 font-bold no-underline"
          data-track="call_click"
        >
          <Phone aria-hidden="true" size={18} strokeWidth={1.75} className="text-brass" />
          {t("cta.callShort")}
          <span className="sr-only">, {business.telephone.value.display}</span>
        </a>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 border-l border-brass/40 font-bold no-underline"
          data-track="directions_click"
        >
          <Navigation aria-hidden="true" size={18} strokeWidth={1.75} className="text-brass" />
          {t("cta.directionsShort")}
          <span className="sr-only"> {t("a11y.newTab")}</span>
        </a>
      </nav>
    </div>
  );
}
