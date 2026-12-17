import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ContactActions } from "@/components/layout/contact-actions";
import { ContactBand } from "@/components/services/contact-band";
import { ServiceIndex } from "@/components/services/service-index";
import { JsonLd } from "@/components/ui/json-ld";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/hrefs";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({
    locale,
    title: t("services.title"),
    description: t("services.description"),
    siteName: t("siteName"),
    ogAlt: t("ogAlt"),
    hrefFor: () => "/services",
  });
}

export default async function ServicesPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const trail = [
    { name: t("nav.home"), href: "/" as const },
    { name: t("nav.services"), href: "/services" as const },
  ];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail.map((c) => ({ name: c.name, path: localizedPath(c.href, locale) })))} />
      <div className="site-container pt-6">
        <Breadcrumbs trail={trail} />
      </div>
      <section aria-labelledby="page-title" className="site-container pb-20 pt-10 lg:pb-32 lg:pt-16">
        <div className="site-grid gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-5">
            <p className="t-eyebrow text-saddle">{t("servicesIndex.eyebrow")}</p>
            <h1 id="page-title" className="t-hero mt-5">
              {t("servicesIndex.title")}
            </h1>
            <p className="t-lead mt-6 max-w-md">{t("servicesIndex.intro")}</p>
            <ContactActions className="mt-10" />
          </div>
          <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6 lg:pt-6">
            <ServiceIndex locale={locale} headingLevel="h2" />
            <p className="t-small mt-6 text-muted">{t("serviceDetail.noPricing")}</p>
          </div>
        </div>
      </section>
      <ContactBand />
    </>
  );
}
