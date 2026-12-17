import { Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { business, telHref } from "@/lib/business/facts";
import { Link } from "@/lib/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

export async function Header() {
  const t = await getTranslations();
  const phone = business.telephone.value.display;
  return (
    <header>
      {/* Compact top strip: location + phone, always visible. */}
      <div className="on-dark bg-espresso text-parchment">
        <div className="site-container flex min-h-11 items-center justify-between gap-4 text-sm">
          <p className="t-eyebrow text-brass">{t("topStrip.location")}</p>
          <a href={telHref} className="inline-flex min-h-11 items-center gap-2 font-bold no-underline hover:underline" data-track="call_click">
            <Phone aria-hidden="true" size={14} strokeWidth={1.75} className="text-brass" />
            <span className="sr-only">{t("visit.phone")}: </span>
            {phone}
          </a>
        </div>
      </div>
      <div className="border-b border-saddle/25 bg-parchment">
        <div className="site-container flex min-h-20 items-center justify-between gap-4">
          <Link href="/" className="-my-2 inline-flex min-h-11 items-center py-2" aria-label={t("a11y.brandHome")}>
            <Logo variant="wordmark" tone="light" className="h-12 w-auto lg:h-14" />
          </Link>
          <nav aria-label={t("a11y.mainNav")} className="hidden lg:block">
            <NavLinks className="flex items-center gap-8" linkClassName="inline-flex min-h-11 items-center text-[17px]" />
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <a
              href={telHref}
              className="btn btn-primary hidden md:inline-flex"
              data-track="call_click"
            >
              <Phone aria-hidden="true" size={16} strokeWidth={1.75} />
              {t("cta.call")}
              <span className="sr-only">, {phone}</span>
            </a>
            <div className="lg:hidden">
              <MobileMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
