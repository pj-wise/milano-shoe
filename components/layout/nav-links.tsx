"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";

export const NAV = [
  { href: "/services", key: "services" },
  { href: "/about", key: "craft" },
  { href: "/visit", key: "visit" },
] as const;

export function NavLinks({ className, linkClassName, onNavigate }: { className?: string; linkClassName?: string; onNavigate?: () => void }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  return (
    <ul className={className}>
      {NAV.map((item) => {
        const active = pathname === item.href || (item.href === "/services" && pathname.startsWith("/services"));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              onClick={onNavigate}
              className={`${linkClassName ?? ""} ${active ? "underline decoration-brass decoration-2 underline-offset-8" : "no-underline hover:underline hover:decoration-1 hover:underline-offset-8"}`}
            >
              {t(item.key)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
