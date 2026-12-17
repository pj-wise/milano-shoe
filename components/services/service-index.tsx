import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ServiceArt } from "@/components/brand/art";
import { publishedServices } from "@/lib/business/services";
import { Link } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/config";

/** Numbered editorial rows with line drawings. Only published (publicly corroborated) groups. */
export async function ServiceIndex({ locale, headingLevel = "h3" }: { locale: Locale; headingLevel?: "h2" | "h3" }) {
  const t = await getTranslations();
  const H = headingLevel;
  return (
    <ol className="border-t border-saddle/25">
      {publishedServices.map((s) => {
        const name = t(`services.${s.id}.name` as never);
        const listedOnly = s.items.every((i) => i.status === "listed" && !i.ownerConfirmed);
        return (
          <li key={s.id} className="border-b border-saddle/25">
            <Link
              href={{ pathname: "/services/[slug]", params: { slug: s.slug[locale] } }}
              className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-4 gap-y-2 py-8 no-underline md:grid-cols-[4rem_1fr_8rem_auto] md:items-center md:gap-x-8"
              data-track="service_select"
              data-track-label={s.id}
            >
              <span className="font-display text-xl text-saddle md:text-2xl" aria-hidden="true">
                {s.number}
              </span>
              <span>
                <H className="t-h3 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{name}</H>
                <span className="t-body mt-2 block max-w-2xl text-muted">{t(`services.${s.id}.summary` as never)}</span>
                {listedOnly ? <span className="t-small mt-2 block text-saddle">{t("servicesIndex.listedNote")}</span> : null}
              </span>
              <ServiceArt kind={s.illustration} className="hidden h-auto w-28 text-saddle md:block" />
              <ArrowRight
                aria-hidden="true"
                className="mt-1 transition-transform duration-[160ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-1 md:mt-0"
                size={22}
                strokeWidth={1.5}
              />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
