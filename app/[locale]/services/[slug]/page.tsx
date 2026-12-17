import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ServiceArt, StitchRule } from "@/components/brand/art";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ContactActions } from "@/components/layout/contact-actions";
import { ContactBand } from "@/components/services/contact-band";
import { JsonLd } from "@/components/ui/json-ld";
import { findServiceBySlug, publishedServices, type ServiceGroup } from "@/lib/business/services";
import { isLocale, locales, type Locale } from "@/lib/i18n/config";
import { localizedPath, type Href } from "@/lib/i18n/hrefs";
import { Link } from "@/lib/i18n/navigation";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => publishedServices.map((s) => ({ locale, slug: s.slug[locale] })));
}

const serviceHref = (s: ServiceGroup, l: Locale): Href => ({ pathname: "/services/[slug]", params: { slug: s.slug[l] } });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const service = findServiceBySlug(slug, locale);
  if (!service) return {};
  const t = await getTranslations({ locale });
  const name = t(`services.${service.id}.name` as never);
  return buildMetadata({
    locale,
    title: t("meta.service.title", { name }),
    description: t("meta.service.description", { summary: t(`services.${service.id}.summary` as never) }),
    siteName: t("meta.siteName"),
    ogAlt: t("meta.ogAlt"),
    hrefFor: (l) => serviceHref(service, l),
  });
}

export default async function ServicePage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const service = findServiceBySlug(slug, locale);
  if (!service) notFound();
  const t = await getTranslations();
  const ns = `services.${service.id}` as const;
  const name = t(`${ns}.name` as never);
  const considerations = t.raw(`${ns}.considerations` as never) as string[];
  const bring = t.raw(`${ns}.bring` as never) as string[];
  const faq = t.raw("serviceDetail.faq") as { q: string; a: string }[];
  const itemNames = Object.fromEntries(service.items.map((i) => [i.id, t(`services.items.${i.id}` as never)]));
  const others = publishedServices.filter((s) => s.id !== service.id);
  const pagePath = localizedPath(serviceHref(service, locale), locale);

  const trail = [
    { name: t("nav.home"), href: "/" as Href },
    { name: t("nav.services"), href: "/services" as Href },
    { name, href: serviceHref(service, locale) },
  ];
  const services = serviceJsonLd(service, itemNames, pagePath);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail.map((c) => ({ name: c.name, path: localizedPath(c.href, locale) })))} />
      {services ? <JsonLd data={services} /> : null}

      <div className="site-container pt-6">
        <Breadcrumbs trail={trail} />
      </div>

      <section aria-labelledby="page-title" className="site-container pb-16 pt-10 lg:pb-24 lg:pt-16">
        <div className="site-grid items-center gap-y-10">
          <div className="col-span-4 md:col-span-6 lg:col-span-6">
            <p className="t-eyebrow text-saddle">{t("serviceDetail.eyebrow", { number: service.number })}</p>
            <h1 id="page-title" className="t-hero mt-5">
              {name}
            </h1>
            <p className="t-lead mt-6 max-w-xl">{t(`${ns}.intro` as never)}</p>
            <ContactActions className="mt-10" />
          </div>
          <div className="col-span-4 md:col-span-2 lg:col-span-5 lg:col-start-8">
            <ServiceArt kind={service.illustration} className="mx-auto h-auto w-full max-w-md text-saddle" />
          </div>
        </div>
      </section>

      <div className="site-container">
        <StitchRule />
      </div>

      <section className="site-container py-16 lg:py-24">
        <div className="site-grid gap-y-14">
          <div className="col-span-4 md:col-span-8 lg:col-span-5">
            <h2 className="t-h3">{t("serviceDetail.scopeTitle")}</h2>
            <ul className="mt-6 border-t border-saddle/25">
              {service.items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-saddle/25 py-4">
                  <span className="t-lead">{itemNames[item.id]}</span>
                  <span className="t-small text-saddle">{t(`services.status.${item.ownerConfirmed ? "corroborated" : item.status}` as never)}</span>
                </li>
              ))}
            </ul>
            <p className="t-small mt-4 text-muted">{t("serviceDetail.scopeNote")}</p>
          </div>
          <div className="col-span-4 grid gap-12 md:col-span-8 md:grid-cols-2 lg:col-span-6 lg:col-start-7">
            <div>
              <h2 className="t-h3">{t("serviceDetail.considerTitle")}</h2>
              <ul className="mt-6 flex flex-col gap-4">
                {considerations.map((c) => (
                  <li key={c} className="grid grid-cols-[20px_1fr] gap-3">
                    <Check aria-hidden="true" size={18} className="mt-1 text-olive" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="t-h3">{t("serviceDetail.bringTitle")}</h2>
              <ul className="mt-6 flex flex-col gap-4">
                {bring.map((c) => (
                  <li key={c} className="grid grid-cols-[20px_1fr] gap-3">
                    <Check aria-hidden="true" size={18} className="mt-1 text-olive" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="border-t border-saddle/25 bg-white/50">
        <div className="site-container py-16 lg:py-24">
          <div className="site-grid gap-y-10">
            <div className="col-span-4 md:col-span-8 lg:col-span-4">
              <h2 id="faq-title" className="t-h2">
                {t("serviceDetail.faqTitle")}
              </h2>
              <p className="t-small mt-6 max-w-sm text-muted">{t("serviceDetail.noPricing")}</p>
            </div>
            <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
              {faq.map((f) => (
                <details key={f.q} className="group border-b border-saddle/25 first:border-t">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-xl [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden="true" className="text-2xl text-saddle transition-transform duration-[160ms] group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="t-body max-w-2xl pb-6">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 ? (
        <nav aria-labelledby="other-title" className="site-container py-16">
          <h2 id="other-title" className="t-eyebrow text-saddle">
            {t("serviceDetail.otherServices")}
          </h2>
          <ul className="mt-6 flex flex-col gap-2 md:flex-row md:gap-10">
            {others.map((s) => (
              <li key={s.id}>
                <Link href={serviceHref(s, locale) as never} className="link-underline inline-flex min-h-11 items-center gap-2 font-display text-2xl">
                  <span className="text-saddle">{s.number}</span> {t(`services.${s.id}.name` as never)}
                  <ArrowRight aria-hidden="true" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <ContactBand />
    </>
  );
}
