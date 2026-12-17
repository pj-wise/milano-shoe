import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

/** Update this date whenever the site's data behaviour changes (analytics, inquiry form, hosting). */
const PRIVACY_UPDATED = "2026-12-17";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildMetadata({
    locale,
    title: t("privacy.title"),
    description: t("privacy.description"),
    siteName: t("siteName"),
    ogAlt: t("ogAlt"),
    hrefFor: () => "/privacy",
  });
}

export default async function PrivacyPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const format = await getFormatter();
  const sections = t.raw("privacy.sections") as { title: string; body: string }[];
  return (
    <>
      <div className="site-container pt-6">
        <Breadcrumbs trail={[{ name: t("nav.home"), href: "/" }, { name: t("nav.privacy") }]} />
      </div>
      <article className="site-container pb-24 pt-10 lg:pt-16">
        <div className="max-w-3xl">
          <h1 className="t-hero">{t("privacy.title")}</h1>
          <p className="t-small mt-4 text-muted">
            {t("privacy.updated", { date: format.dateTime(new Date(`${PRIVACY_UPDATED}T12:00:00`), { dateStyle: "long" }) })}
          </p>
          {sections.map((s) => (
            <section key={s.title} className="mt-12 border-t border-saddle/25 pt-8">
              <h2 className="t-h3">{s.title}</h2>
              <p className="t-body mt-4">{s.body}</p>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
