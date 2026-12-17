import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";

export default async function LocaleNotFound() {
  const t = await getTranslations();
  return (
    <section aria-labelledby="nf-title" className="site-container py-24 lg:py-32">
      <title>{t("meta.notFound.title")}</title>
      <meta name="robots" content="noindex" />
      <p className="t-eyebrow text-saddle">{t("notFound.eyebrow")}</p>
      <h1 id="nf-title" className="t-hero mt-5 max-w-3xl">
        {t("notFound.title")}
      </h1>
      <p className="t-lead mt-6 max-w-xl">{t("notFound.body")}</p>
      <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2">
        {(
          [
            ["/", "nav.home"],
            ["/services", "nav.services"],
            ["/visit", "nav.visit"],
          ] as const
        ).map(([href, key]) => (
          <li key={href}>
            <Link href={href} className="link-underline inline-flex min-h-11 items-center font-bold">
              {t(key)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
