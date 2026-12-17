import { z } from "zod";

/**
 * Public environment, validated once. Only NEXT_PUBLIC_* values are read here,
 * so this module is safe to import from client components.
 */
const publicEnvSchema = z.object({
  siteUrl: z
    .url({ protocol: /^https?$/ })
    .transform((u) => u.replace(/\/+$/, ""))
    .optional(),
  stage: z.enum(["preview", "production"]).default("preview"),
  analyticsEnabled: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export function parsePublicEnv(raw: Record<string, string | undefined>): PublicEnv {
  const parsed = publicEnvSchema.safeParse({
    siteUrl: raw.NEXT_PUBLIC_SITE_URL || undefined,
    stage: raw.NEXT_PUBLIC_SITE_STAGE || undefined,
    analyticsEnabled: raw.NEXT_PUBLIC_ANALYTICS_ENABLED || undefined,
  });
  if (!parsed.success) {
    throw new Error(`Invalid public environment: ${z.prettifyError(parsed.error)}`);
  }
  if (parsed.data.stage === "production" && !parsed.data.siteUrl) {
    throw new Error("NEXT_PUBLIC_SITE_URL is required when NEXT_PUBLIC_SITE_STAGE=production.");
  }
  return parsed.data;
}

export const publicEnv = parsePublicEnv({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SITE_STAGE: process.env.NEXT_PUBLIC_SITE_STAGE,
  NEXT_PUBLIC_ANALYTICS_ENABLED: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED,
});

/** Placeholder origin used only for absolute URLs while no domain is confirmed (preview stage, noindex). */
export const PREVIEW_ORIGIN = "http://localhost:3000";

export const siteOrigin = publicEnv.siteUrl ?? PREVIEW_ORIGIN;
export const isIndexable = publicEnv.stage === "production" && Boolean(publicEnv.siteUrl);
