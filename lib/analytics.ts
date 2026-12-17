import { publicEnv } from "@/lib/validation/env";

/**
 * Consent-aware analytics hook-point. OFF by default (NEXT_PUBLIC_ANALYTICS_ENABLED=false) and no provider is installed.
 * Events carry only the event name and a coarse, non-personal label (e.g. service id, locale). Never phone numbers,
 * contact details, free text or photos.
 */
export type AnalyticsEvent = "call_click" | "directions_click" | "service_select" | "inquiry_success";

export interface AnalyticsPayload {
  label?: string;
  locale?: string;
}

const ALLOWED_LABEL = /^[a-z0-9-]{1,40}$/i;

export function sanitizePayload(payload: AnalyticsPayload = {}): AnalyticsPayload {
  const out: AnalyticsPayload = {};
  if (payload.label && ALLOWED_LABEL.test(payload.label)) out.label = payload.label;
  if (payload.locale && ALLOWED_LABEL.test(payload.locale)) out.locale = payload.locale;
  return out;
}

export function hasConsent(): boolean {
  // No consent UI exists yet; until one is approved, analytics never send.
  return false;
}

export function track(event: AnalyticsEvent, payload?: AnalyticsPayload) {
  if (!publicEnv.analyticsEnabled || !hasConsent()) return;
  const safe = sanitizePayload(payload);
  // Provider integration goes here after approval, e.g. window.plausible?.(event, { props: safe }).
  void event;
  void safe;
}
