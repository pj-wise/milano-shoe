import { createSerwistRoute } from "@serwist/turbopack";
import { spawnSync } from "node:child_process";

// Revision for the precached offline pages: git commit when available, otherwise a build-time stamp.
const revision =
  spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout?.trim() || String(Date.now());

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute({
  swSrc: "app/sw.ts",
  useNativeEsbuild: true,
  // Precache only the app shell (JS/CSS) and icons; large images and CJK font chunks are cached at runtime.
  globPatterns: [".next/static/**/*.{js,css}", "public/icons/*.png"],
  additionalPrecacheEntries: ["en", "es", "zh-CN"].map((l) => ({ url: `/${l}/offline`, revision })),
});
