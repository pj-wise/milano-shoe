export const locales = ["en", "es", "zh-CN"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Native names: shown in the language menu. Never flags. */
export const localeNames: Record<Locale, string> = {
  en: "English",
  es: "Español",
  "zh-CN": "简体中文",
};

/** Short code for the language button. */
export const localeShort: Record<Locale, string> = {
  en: "EN",
  es: "ES",
  "zh-CN": "中文",
};

/** BCP 47 tags for <html lang>, hreflang and Open Graph. */
export const localeTags: Record<Locale, { lang: string; og: string }> = {
  en: { lang: "en-US", og: "en_US" },
  es: { lang: "es-US", og: "es_US" },
  "zh-CN": { lang: "zh-CN", og: "zh_CN" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}
