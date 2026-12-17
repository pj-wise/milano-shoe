import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./config";

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "always",
  localeDetection: true,
  localeCookie: {
    name: "NEXT_LOCALE",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  },
  // Stable, localized URL dictionary. zh-CN keeps Latin slugs to avoid percent-encoded URLs.
  pathnames: {
    "/": "/",
    "/services": { en: "/services", es: "/servicios", "zh-CN": "/services" },
    "/services/[slug]": { en: "/services/[slug]", es: "/servicios/[slug]", "zh-CN": "/services/[slug]" },
    "/about": { en: "/about", es: "/oficio", "zh-CN": "/about" },
    "/visit": { en: "/visit", es: "/visitanos", "zh-CN": "/visit" },
    "/privacy": { en: "/privacy", es: "/privacidad", "zh-CN": "/privacy" },
    "/offline": "/offline",
  },
});

export type AppPathname = keyof typeof routing.pathnames;
