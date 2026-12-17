import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import type { Href } from "@/lib/i18n/hrefs";

export interface Crumb {
  name: string;
  href?: Href;
}

export async function Breadcrumbs({ trail }: { trail: readonly Crumb[] }) {
  const t = await getTranslations("a11y");
  return (
    <nav aria-label={t("breadcrumb")} className="t-small">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted">
        {trail.map((c, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={c.name} className="flex items-center gap-2">
              {c.href && !last ? (
                <Link href={c.href as never} className="link-underline inline-flex min-h-11 items-center text-espresso">
                  {c.name}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="inline-flex min-h-11 items-center">
                  {c.name}
                </span>
              )}
              {!last ? <ChevronRight aria-hidden="true" size={14} /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
