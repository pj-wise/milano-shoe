import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RetryButton } from "@/components/layout/retry-button";
import { business, formatAddressLines, telHref } from "@/lib/business/facts";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({
    locale,
    title: t("offline.title"),
    description: t("home.description"),
    siteName: t("siteName"),
    ogAlt: t("ogAlt"),
    hrefFor: () => "/offline",
    noindex: true,
  });
}

/**
 * Precached by the service worker and served when a navigation fails offline.
 * Shows saved NAP; tel: still works via the device; directions are shown as text (they need a network).
 */
export default async function OfflinePage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const [line1, line2] = formatAddressLines();
  return (
    <section aria-labelledby="page-title" className="site-container py-20 lg:py-28">
      <div className="max-w-2xl">
        <p className="t-eyebrow text-saddle">{t("offline.eyebrow")}</p>
        <h1 id="page-title" className="t-h2 mt-4">
          {t("offline.title")}
        </h1>
        <p className="t-lead mt-6">{t("offline.body")}</p>
        <div className="mt-8 rounded-panel border border-saddle/25 bg-white p-6">
          <p className="font-bold">{business.name.value}</p>
          <address className="mt-2 not-italic">
            {line1}
            <br />
            {line2}
          </address>
          <a href={telHref} className="btn btn-primary mt-6">
            {t("cta.call")} · {business.telephone.value.display}
          </a>
          <p className="t-small mt-3 text-muted">{t("offline.callNote")}</p>
          <p className="t-small mt-1 text-muted">{t("offline.directionsNote")}</p>
          <p className="t-small mt-1 text-muted">{t("visit.hoursUnconfirmed")}</p>
        </div>
        <div className="mt-8">
          <RetryButton label={t("offline.retry")} />
        </div>
      </div>
    </section>
  );
}
