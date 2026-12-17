"use client";

import { useTranslations } from "next-intl";
import { business, telHref } from "@/lib/business/facts";

export default function LocaleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations();
  return (
    <section role="alert" className="site-container py-24">
      <h1 className="t-h2">{t("error.title")}</h1>
      <p className="t-lead mt-6 max-w-xl">{t("error.body")}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="btn btn-outline" onClick={reset}>
          {t("error.retry")}
        </button>
        <a href={telHref} className="btn btn-primary">
          {t("cta.call")} · {business.telephone.value.display}
        </a>
      </div>
    </section>
  );
}
