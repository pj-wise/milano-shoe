import { getTranslations } from "next-intl/server";
import { SectionHeading } from "@/components/ui/section-heading";

export async function ProcessSteps() {
  const t = await getTranslations("process");
  const steps = t.raw("steps") as { title: string; body: string }[];
  return (
    <section aria-labelledby="process-title" className="site-container py-20 lg:py-32">
      <div className="site-grid gap-y-10">
        <div className="col-span-4 md:col-span-8 lg:col-span-4">
          <SectionHeading id="process-title" eyebrow={t("eyebrow")} title={t("title")} />
          <p className="t-small mt-6 max-w-sm text-muted">{t("note")}</p>
        </div>
        <ol className="reveal col-span-4 grid gap-10 md:col-span-8 md:grid-cols-3 lg:col-span-7 lg:col-start-6">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-saddle pt-6">
              <span className="font-display text-4xl text-saddle" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="t-h3 mt-4">{s.title}</h3>
              <p className="t-body mt-3">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
