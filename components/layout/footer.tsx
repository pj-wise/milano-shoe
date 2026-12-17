import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { business, directionsUrl, formatAddressLines, telHref } from "@/lib/business/facts";
import { Link } from "@/lib/i18n/navigation";
import { publicEnv } from "@/lib/validation/env";
import { LocaleLinks } from "./language-switcher";

export async function Footer() {
  const t = await getTranslations();
  const [line1, line2] = formatAddressLines();
  return (
    <footer className="on-dark bg-espresso text-parchment">
      <div className="site-container py-16 lg:py-24">
        <div className="site-grid gap-y-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <Logo variant="lockup" tone="dark" className="h-auto w-48" />
            <p className="sr-only">{business.name.value}</p>
            <p className="t-body mt-6 max-w-xs text-parchment/90">{t("footer.tagline")}</p>
          </div>
          <div className="col-span-4 lg:col-span-3">
            <h2 className="t-eyebrow mb-4 text-brass">{t("footer.contact")}</h2>
            <address className="not-italic">
              <p>{business.name.value}</p>
              <p>{line1}</p>
              <p>{line2}</p>
              <p className="mt-3">
                <a href={telHref} className="link-underline inline-flex min-h-11 items-center font-bold" data-track="call_click">
                  {business.telephone.value.display}
                </a>
              </p>
            </address>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline inline-flex min-h-11 items-center"
              data-track="directions_click"
            >
              {t("cta.directions")}
              <span className="sr-only"> {t("a11y.newTab")}</span>
            </a>
          </div>
          <nav aria-label={t("a11y.footerNav")} className="col-span-2 lg:col-span-2">
            <h2 className="t-eyebrow mb-4 text-brass">{t("footer.explore")}</h2>
            <ul>
              {(
                [
                  ["/", "nav.home"],
                  ["/services", "nav.services"],
                  ["/about", "nav.craft"],
                  ["/visit", "nav.visit"],
                  ["/privacy", "nav.privacy"],
                ] as const
              ).map(([href, key]) => (
                <li key={href}>
                  <Link href={href} className="link-underline inline-flex min-h-11 min-w-11 items-center">
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-span-2 lg:col-span-3">
            <h2 className="t-eyebrow mb-4 text-brass">{t("footer.elsewhere")}</h2>
            <a
              href={business.yelpUrl.value}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline inline-flex min-h-11 items-center"
            >
              {t("visit.yelp")}
              <span className="sr-only"> {t("a11y.newTab")}</span>
            </a>
            <h2 className="t-eyebrow mb-2 mt-8 text-brass">{t("footer.language")}</h2>
            <LocaleLinks className="flex flex-col" />
          </div>
        </div>
        <hr className="rule mt-16" />
        <div className="mt-6 flex flex-col gap-2 text-sm text-parchment/80 md:flex-row md:justify-between">
          <p>{t("footer.rights", { year: new Date().getFullYear() })}</p>
          {publicEnv.stage === "preview" ? <p className="max-w-xl md:text-right">{t("footer.concept")}</p> : null}
        </div>
      </div>
    </footer>
  );
}
