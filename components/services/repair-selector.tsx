"use client";

import { ArrowRight, Phone } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import { telHref } from "@/lib/business/facts";
import {
  questionsFor,
  relatedService,
  selectorIssues,
  selectorItems,
  type SelectorIssue,
  type SelectorItem,
} from "@/lib/business/selector";
import { getService } from "@/lib/business/services";
import type { Locale } from "@/lib/i18n/config";
import { Link } from "@/lib/i18n/navigation";
import { track } from "@/lib/analytics";

const EASE = [0.22, 1, 0.36, 1] as const;

function Options<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  label,
}: {
  legend: string;
  name: string;
  options: readonly T[];
  value: T | null;
  onChange: (v: T) => void;
  label: (v: T) => string;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="t-eyebrow mb-4 text-saddle">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o}
            className="relative inline-flex min-h-11 cursor-pointer items-center rounded-control border border-espresso/50 bg-white px-4 text-[16px] transition-colors duration-[160ms] has-[:checked]:border-saddle has-[:checked]:bg-saddle has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-espresso"
          >
            <input
              type="radio"
              name={name}
              value={o}
              checked={value === o}
              onChange={() => onChange(o)}
              className="sr-only"
            />
            {label(o)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * "What needs attention?" Suggests questions to ask the shop. Never diagnoses, estimates or guarantees,
 * and only links to published services.
 */
export function RepairSelector() {
  const t = useTranslations("selector");
  const tServices = useTranslations("services");
  const tCta = useTranslations("cta");
  const locale = useLocale() as Locale;
  const reduce = useReducedMotion();
  const [item, setItem] = useState<SelectorItem | null>(null);
  const [issue, setIssue] = useState<SelectorIssue | null>(null);
  const uid = useId();

  const ready = item !== null && issue !== null;
  const keys = ready ? questionsFor(item, issue) : ["general.bring", "general.timing", "general.cost"];
  const serviceId = ready ? relatedService(item, issue) : null;
  const service = serviceId ? getService(serviceId) : undefined;

  return (
    <div className="site-grid gap-y-10">
      <form
        className="col-span-4 flex flex-col gap-8 md:col-span-8 lg:col-span-6"
        onSubmit={(e) => e.preventDefault()}
        aria-describedby={`${uid}-disclaimer`}
      >
        <Options
          legend={t("itemLegend")}
          name={`${uid}-item`}
          options={selectorItems}
          value={item}
          onChange={setItem}
          label={(v) => t(`items.${v}`)}
        />
        <Options
          legend={t("issueLegend")}
          name={`${uid}-issue`}
          options={selectorIssues}
          value={issue}
          onChange={setIssue}
          label={(v) => t(`issues.${v}`)}
        />
      </form>
      <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8">
        <div className="rounded-panel border border-saddle/25 bg-white p-6 md:p-8">
          <h3 className="t-h3">{t("resultTitle")}</h3>
          <div aria-live="polite" aria-atomic="true">
            {!ready ? <p className="t-small mt-3 text-muted">{t("placeholder")}</p> : null}
            <AnimatePresence mode="wait" initial={false}>
              <motion.ol
                key={keys.join("|")}
                className="mt-5 flex list-decimal flex-col gap-3 pl-5 marker:text-saddle"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
              >
                {keys.map((k) => (
                  <li key={k} className="pl-1">
                    {t(`questions.${k}` as never)}
                  </li>
                ))}
              </motion.ol>
            </AnimatePresence>
          </div>
          <div className="mt-8 flex flex-col gap-3">
            <a
              href={telHref}
              className="btn btn-primary"
              data-track="call_click"
              onClick={() => track("call_click", { label: "selector" })}
            >
              <Phone aria-hidden="true" size={18} strokeWidth={1.75} />
              {tCta("call")}
            </a>
            {service ? (
              <Link
                href={{ pathname: "/services/[slug]", params: { slug: service.slug[locale] } }}
                className="link-underline inline-flex min-h-11 items-center gap-2"
                onClick={() => track("service_select", { label: service.id })}
              >
                {t("related", { name: tServices(`${service.id}.name` as never) })}
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            ) : null}
          </div>
          <p id={`${uid}-disclaimer`} className="t-small mt-6 border-t border-saddle/25 pt-4 text-muted">
            {t("disclaimer")}
          </p>
        </div>
      </div>
    </div>
  );
}
