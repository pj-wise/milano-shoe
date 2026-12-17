/// <reference lib="webworker" />
import {
  CacheFirst,
  ExpirationPlugin,
  NetworkFirst,
  NetworkOnly,
  Serwist,
  StaleWhileRevalidate,
  type PrecacheEntry,
  type RuntimeCaching,
  type SerwistGlobalConfig,
} from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}
declare const self: ServiceWorkerGlobalScope;

const LOCALES = ["en", "es", "zh-CN"] as const;

const sameOrigin = (url: URL) => url.origin === self.location.origin;

/**
 * Caching policy:
 * - Page navigations + RSC payloads: network-first, short timeout, small bounded cache (offline fallback below).
 * - Fonts: cache-first (immutable hashed files).
 * - Images/icons: stale-while-revalidate, bounded.
 * - API routes and anything else: network-only. Only GET requests are ever matched, so form posts
 *   (if an inquiry feature is enabled later) are never cached.
 */
const runtimeCaching: RuntimeCaching[] = [
  {
    matcher: ({ url }) => sameOrigin(url) && url.pathname.startsWith("/api/"),
    handler: new NetworkOnly(),
  },
  {
    matcher: ({ request, url }) => sameOrigin(url) && request.mode === "navigate",
    handler: new NetworkFirst({
      cacheName: "pages",
      networkTimeoutSeconds: 4,
      plugins: [new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 7 * 24 * 60 * 60 })],
    }),
  },
  {
    matcher: ({ request, url }) => sameOrigin(url) && request.headers.get("RSC") === "1",
    handler: new NetworkFirst({
      cacheName: "pages-rsc",
      networkTimeoutSeconds: 4,
      plugins: [new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 7 * 24 * 60 * 60 })],
    }),
  },
  {
    matcher: ({ url }) => sameOrigin(url) && /\.(woff2?|ttf|otf)$/.test(url.pathname),
    handler: new CacheFirst({
      cacheName: "fonts",
      plugins: [new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 365 * 24 * 60 * 60 })],
    }),
  },
  {
    matcher: ({ url }) => sameOrigin(url) && /\.(png|svg|ico|webp|avif|jpe?g)$/.test(url.pathname),
    handler: new StaleWhileRevalidate({
      cacheName: "images",
      plugins: [new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 30 * 24 * 60 * 60 })],
    }),
  },
];

const offlineUrl = (pathname: string) => {
  const locale = LOCALES.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`)) ?? "en";
  return `/${locale}/offline`;
};

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // New versions wait until all tabs close; the page shows nothing blocking. See components/layout/pwa.tsx.
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
  fallbacks: {
    entries: LOCALES.map((l) => ({
      url: `/${l}/offline`,
      matcher: ({ request }: { request: Request }) =>
        request.destination === "document" && offlineUrl(new URL(request.url).pathname) === `/${l}/offline`,
    })),
  },
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") void self.skipWaiting();
});

serwist.addEventListeners();
