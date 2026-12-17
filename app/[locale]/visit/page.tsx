import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { VisitBlock } from "@/components/services/visit-block";
import { JsonLd } from "@/components/ui/json-ld";
import { business } from "@/lib/business/facts";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/hrefs";
import { breadcrumbJsonLd, localBusinessJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({
    locale,
    title: t("visit.title"),
    description: t("visit.description"),
    siteName: t("siteName"),
    ogAlt: t("ogAlt"),
    hrefFor: () => "/visit",
  });
}

export default async function VisitPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const before = t.raw("visitPage.before") as string[];
  return (
    <>
      <JsonLd data={localBusinessJsonLd(locale, localizedPath("/", locale))} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("nav.home"), path: localizedPath("/", locale) },
          { name: t("nav.visit"), path: localizedPath("/visit", locale) },
        ])}
      />
      <div className="site-container pt-6">
        <Breadcrumbs trail={[{ name: t("nav.home"), href: "/" }, { name: t("nav.visit") }]} />
      </div>
      <div className="site-container pt-10">
        <p className="t-lead max-w-2xl">{t("visitPage.intro")}</p>
      </div>
      <VisitBlock headingAs="h1" />
      <section aria-labelledby="before-title" className="border-t border-saddle/25 bg-white/50">
        <div className="site-container py-16 lg:py-24">
          <div className="site-grid gap-y-8">
            <h2 id="before-title" className="t-h2 col-span-4 md:col-span-8 lg:col-span-4">
              {t("visitPage.beforeTitle")}
            </h2>
            <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
              <ol className="flex list-decimal flex-col gap-4 pl-6 marker:font-display marker:text-saddle">
                {before.map((b) => (
                  <li key={b} className="t-lead pl-2">
                    {b}
                  </li>
                ))}
              </ol>
              <p className="t-small mt-8 text-muted">{t("visitPage.noEmail")}</p>
              <a
                href={business.yelpUrl.value}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline mt-4 inline-flex min-h-11 items-center"
              >
                {t("visit.yelp")}
                <span className="sr-only"> {t("a11y.newTab")}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
