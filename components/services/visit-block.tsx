import { Clock, MapPin, Phone } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { ContactActions } from "@/components/layout/contact-actions";
import { business, formatAddressLines, telHref } from "@/lib/business/facts";
import { hours } from "@/lib/business/hours";
import { SectionHeading } from "@/components/ui/section-heading";

export async function HoursStatus() {
  const t = await getTranslations("visit");
  const format = await getFormatter();
  if (!hours.confirmed) {
    return (
      <div>
        <p className="font-bold">{t("hoursUnconfirmed")}</p>
        <p className="t-small mt-2 max-w-md text-muted">{t("hoursNote")}</p>
      </div>
    );
  }
  return (
    <div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
        {hours.confirmed.schedule.map((d) => (
          <div key={d.day} className="contents">
            <dt>{t(`days.${d.day}`)}</dt>
            <dd>{d.opens && d.closes ? `${d.opens}–${d.closes}` : t("closed")}</dd>
          </div>
        ))}
      </dl>
      <p className="t-small mt-2 text-muted">
        {t("hoursVerified", { date: format.dateTime(new Date(hours.confirmed.verifiedOn), { dateStyle: "long" }) })}
      </p>
    </div>
  );
}

export async function VisitBlock({ headingAs = "h2" }: { headingAs?: "h1" | "h2" }) {
  const t = await getTranslations("visit");
  const [line1, line2] = formatAddressLines();
  return (
    <section aria-labelledby="visit-title" className="site-container py-20 lg:py-32">
      <div className="site-grid gap-y-12">
        <div className="col-span-4 md:col-span-8 lg:col-span-5">
          <SectionHeading id="visit-title" as={headingAs} eyebrow={t("eyebrow")} title={t("title")} />
          <ContactActions className="mt-10" />
          <p className="t-small mt-4 text-muted">{t("mapNote")}</p>
        </div>
        <dl className="col-span-4 grid gap-8 md:col-span-8 lg:col-span-6 lg:col-start-7">
          <div className="border-t border-saddle/25 pt-6">
            <dt className="t-eyebrow flex items-center gap-3 text-saddle">
              <MapPin aria-hidden="true" size={18} strokeWidth={1.5} />
              {t("address")}
            </dt>
            <dd className="mt-2 pl-[30px]">
                <address className="t-lead not-italic">
                  {line1}
                  <br />
                  {line2}
                </address>
              </dd>
          </div>
          <div className="border-t border-saddle/25 pt-6">
            <dt className="t-eyebrow flex items-center gap-3 text-saddle">
              <Phone aria-hidden="true" size={18} strokeWidth={1.5} />
              {t("phone")}
            </dt>
            <dd className="mt-2 pl-[30px]">
                <a href={telHref} className="t-lead link-underline inline-flex min-h-11 items-center" data-track="call_click">
                  {business.telephone.value.display}
                </a>
              </dd>
          </div>
          <div className="border-t border-saddle/25 pt-6">
            <dt className="t-eyebrow flex items-center gap-3 text-saddle">
              <Clock aria-hidden="true" size={18} strokeWidth={1.5} />
              {t("hours")}
            </dt>
            <dd className="mt-2 pl-[30px]">
                <HoursStatus />
              </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
