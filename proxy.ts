import createMiddleware from "next-intl/middleware";
import { routing } from "@/lib/i18n/routing";

/** Locale negotiation: NEXT_LOCALE cookie, then Accept-Language, then English. Adds locale prefix to bare paths. */
export default createMiddleware(routing);

export const config = {
  // Skip API, Next internals, the service worker route and any file with an extension.
  matcher: ["/((?!api|_next|_vercel|serwist|.*\\..*).*)"],
};
