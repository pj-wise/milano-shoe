import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Monogram } from "@/components/brand/logo";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ContactActions } from "@/components/layout/contact-actions";
import { ContactBand } from "@/components/services/contact-band";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({
    locale,
    title: t("about.title"),
    description: t("about.description"),
    siteName: t("siteName"),
    ogAlt: t("ogAlt"),
    hrefFor: () => "/about",
  });
}

/** Craft values only: no fictional founder, history, certifications or origin claims. */
export default async function AboutPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const values = t.raw("about.values") as { title: string; body: string }[];
  return (
    <>
      <div className="site-container pt-6">
        <Breadcrumbs trail={[{ name: t("nav.home"), href: "/" }, { name: t("nav.craft") }]} />
      </div>
      <section aria-labelledby="page-title" className="site-container pb-16 pt-10 lg:pb-24 lg:pt-16">
        <div className="site-grid items-end gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <p className="t-eyebrow text-saddle">{t("about.eyebrow")}</p>
            <h1 id="page-title" className="t-hero mt-5">
              {t("about.title")}
            </h1>
          </div>
          <p className="t-lead col-span-4 md:col-span-8 lg:col-span-4 lg:col-start-9">{t("about.lead")}</p>
        </div>
      </section>

      <section className="on-dark bg-espresso text-parchment">
        <div className="site-container py-20 lg:py-28">
          <div className="site-grid gap-y-12">
            <div className="col-span-4 hidden md:col-span-2 md:block lg:col-span-3">
              <Monogram className="h-auto w-24 text-brass lg:w-32" strokeWidth={3} />
            </div>
            <ol className="reveal col-span-4 md:col-span-6 lg:col-span-8 lg:col-start-5">
              {values.map((v, i) => (
                <li key={v.title} className="grid gap-4 border-t border-brass/40 py-10 md:grid-cols-[5rem_1fr]">
                  <span className="font-display text-3xl text-brass" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="t-h3">{v.title}</h2>
                    <p className="t-lead mt-4 max-w-2xl text-parchment/90">{v.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="site-container py-20 lg:py-28">
        <div className="max-w-2xl">
          <p className="t-h3">{t("about.closing")}</p>
          <ContactActions className="mt-10" />
        </div>
      </section>
      <ContactBand />
    </>
  );
}
