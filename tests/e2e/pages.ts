export const LOCALES = ["en", "es", "zh-CN"] as const;

/** Every public route, per locale (localized slugs). */
export const PAGES: Record<(typeof LOCALES)[number], string[]> = {
  en: ["/en", "/en/services", "/en/services/shoes-and-boots", "/en/services/leather-goods", "/en/services/luggage-and-zippers", "/en/about", "/en/visit", "/en/privacy"],
  es: ["/es", "/es/servicios", "/es/servicios/zapatos-y-botas", "/es/servicios/articulos-de-piel", "/es/servicios/maletas-y-cierres", "/es/oficio", "/es/visitanos", "/es/privacidad"],
  "zh-CN": ["/zh-CN", "/zh-CN/services", "/zh-CN/services/shoes-and-boots", "/zh-CN/services/leather-goods", "/zh-CN/services/luggage-and-zippers", "/zh-CN/about", "/zh-CN/visit", "/zh-CN/privacy"],
};
export const ALL_PAGES = Object.values(PAGES).flat();
