import { getTranslations } from "next-intl/server";
import { ContactActions } from "@/components/layout/contact-actions";
import { StitchRule } from "@/components/brand/art";

export async function ContactBand() {
  const t = await getTranslations("band");
  return (
    <section aria-labelledby="band-title" className="on-dark bg-espresso text-parchment">
      <div className="site-container py-20 lg:py-28">
        <div className="site-grid items-end gap-y-8">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <h2 id="band-title" className="t-h2">
              {t("title")}
            </h2>
            <StitchRule tone="dark" className="mt-8 max-w-md" />
            <p className="t-lead mt-6 max-w-xl text-parchment/90">{t("body")}</p>
          </div>
          <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:justify-self-end">
            <ContactActions variant="dark" />
          </div>
        </div>
      </div>
    </section>
  );
}
