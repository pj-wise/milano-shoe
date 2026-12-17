import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ShoeArt } from "@/components/brand/art";
import { ContactActions } from "@/components/layout/contact-actions";
import { ContactBand } from "@/components/services/contact-band";
import { GallerySection } from "@/components/services/gallery-section";
import { ProcessSteps } from "@/components/services/process-steps";
import { RepairSelector } from "@/components/services/repair-selector";
import { ServiceIndex } from "@/components/services/service-index";
import { VisitBlock } from "@/components/services/visit-block";
import { JsonLd } from "@/components/ui/json-ld";
import { SectionHeading } from "@/components/ui/section-heading";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/hrefs";
import { Link } from "@/lib/i18n/navigation";
import { localBusinessJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({
    locale,
    title: t("home.title"),
    description: t("home.description"),
    siteName: t("siteName"),
    ogAlt: t("ogAlt"),
    hrefFor: () => "/",
  });
}

export default async function HomePage({ params }: Props) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <>
      <JsonLd data={localBusinessJsonLd(locale, localizedPath("/", locale))} />

      {/* Hero: asymmetric 5/7 on desktop; natural reading order on mobile. Text is never animated. */}
      <section aria-labelledby="hero-title" className="overflow-hidden">
        <div className="site-container">
          <div className="site-grid items-stretch gap-y-10 py-12 lg:py-0">
            <div className="col-span-4 flex flex-col justify-center md:col-span-6 lg:col-span-5 lg:py-28">
              <p className="t-eyebrow text-saddle">{t("hero.eyebrow")}</p>
              <h1 id="hero-title" className="t-hero mt-5">
                {t("hero.title")}
              </h1>
              <p className="t-lead mt-6 max-w-md">{t("hero.lead")}</p>
              <ContactActions className="mt-10" />
              <p className="t-small mt-6 text-muted">{t("hero.note")}</p>
            </div>
            <div className="relative col-span-4 md:col-span-8 lg:col-span-7">
              <div className="hero-art relative flex h-full min-h-[260px] items-center justify-center bg-saddle px-6 py-12 sm:min-h-[340px] lg:-mr-[var(--gutter)] lg:min-h-[560px] lg:px-12 xl:mr-0">
                <div aria-hidden="true" className="decor pointer-events-none absolute inset-0 flex justify-around px-6">
                  {Array.from({ length: 9 }, (_, i) => (
                    <span key={i} className="h-full w-px bg-brass/15" />
                  ))}
                </div>
                <ShoeArt className="relative w-full max-w-[620px]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="services-title" className="site-container py-20 lg:py-32">
        <div className="site-grid gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <SectionHeading id="services-title" eyebrow={t("servicesIndex.eyebrow")} title={t("servicesIndex.title")} />
            <p className="t-body mt-6 max-w-md">{t("servicesIndex.intro")}</p>
            <Link href="/services" className="link-underline mt-6 inline-flex min-h-11 items-center gap-2 font-bold">
              {t("cta.explore")}
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
          <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
            <ServiceIndex locale={locale} />
          </div>
        </div>
      </section>

      <section aria-labelledby="selector-title" className="border-y border-saddle/25 bg-white/50">
        <div className="site-container py-20 lg:py-28">
          <div className="mb-12 max-w-2xl">
            <SectionHeading id="selector-title" eyebrow={t("selector.eyebrow")} title={t("selector.title")} />
            <p className="t-body mt-6">{t("selector.intro")}</p>
          </div>
          <RepairSelector />
        </div>
      </section>

      <ProcessSteps />

      {/* Before/after gallery: renders only when real, consented, owner-approved pairs exist. */}
      <GallerySection />

      <ContactBand />
      <VisitBlock />
    </>
  );
}
