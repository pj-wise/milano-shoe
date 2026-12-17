import "../globals.css";
import type { Metadata, Viewport } from "next";
import { Lato, Noto_Sans_SC, Noto_Serif, Noto_Serif_SC } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { AnalyticsListener } from "@/components/layout/analytics-listener";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { PwaProvider } from "@/components/layout/pwa";
import { StickyContactBar } from "@/components/layout/sticky-contact-bar";
import { localeTags, locales } from "@/lib/i18n/config";
import { routing } from "@/lib/i18n/routing";
import { publicEnv, siteOrigin } from "@/lib/validation/env";

// SIL OFL fonts, self-hosted at build time by next/font. Latin fonts preload; CJK fonts never preload
// and are only referenced (and therefore only downloaded) on zh-CN pages.
const notoSerif = Noto_Serif({
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-noto-serif",
  display: "swap",
});
const lato = Lato({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], variable: "--font-lato", display: "swap" });
const notoSerifSC = Noto_Serif_SC({ weight: ["400"], variable: "--font-noto-serif-sc", display: "swap", preload: false });
const notoSansSC = Noto_Sans_SC({ weight: ["400", "700"], variable: "--font-noto-sans-sc", display: "swap", preload: false });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#241B17",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteOrigin),
    applicationName: t("siteName"),
    manifest: `/${locale}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: "Milano", statusBarStyle: "black-translucent" },
    formatDetection: { telephone: false },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "a11y" });
  const fontVars = [notoSerif.variable, lato.variable, locale === "zh-CN" ? `${notoSerifSC.variable} ${notoSansSC.variable}` : ""].join(" ");

  return (
    <html lang={localeTags[locale].lang} className={fontVars}>
      <body>
        <NextIntlClientProvider>
          <PwaProvider>
            <a href="#main" className="skip-link">
              {t("skipLink")}
            </a>
            <Header />
            <main id="main" tabIndex={-1} className="focus:outline-none">
              {children}
            </main>
            <Footer />
            <StickyContactBar />
            {publicEnv.analyticsEnabled ? <AnalyticsListener /> : null}
          </PwaProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
