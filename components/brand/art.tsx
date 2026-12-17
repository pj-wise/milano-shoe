import art from "./art-paths.json";

/** Hero illustration: original vector shoe with stitched welt. Illustrative, not a photo of Milano's work. */
export function ShoeArt({ className }: { className?: string }) {
  const s = art.shoe;
  return (
    <svg viewBox={s.viewBox} className={className} aria-hidden="true" focusable="false">
      <path d={s.upper} className="fill-brass/30 stroke-brass" strokeWidth={2.5} />
      <path d={s.sole} className="fill-espresso stroke-brass" strokeWidth={2.5} strokeLinejoin="round" />
      <path
        d={s.stitch}
        fill="none"
        className="stroke-brass stitch-draw"
        strokeWidth={2.5}
        strokeDasharray="1 7"
        strokeLinecap="round"
      />
      {s.laces.map((d) => (
        <path key={d} d={d} className="stroke-brass" strokeWidth={2.5} strokeLinecap="round" />
      ))}
    </svg>
  );
}

type Kind = "shoe" | "bag" | "luggage" | "brush";

/** Single-weight line drawings for the service index. currentColor stroke. */
export function ServiceArt({ kind, className }: { kind: Kind; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 80"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "shoe" && (
        <>
          <path d="M8 56c0-6 14-10 34-12 12-1 20-6 25-14 4-8 9-13 16-13 8 0 11 8 14 15 3 7 9 10 15 10v16c-26 1-62 2-102 1-2 0-2-1-2-3z" />
          <path d="M8 59l3 8h79l3-3h19" />
          <path d="M14 54c26 2 64 2 96-1" strokeDasharray="1 4" />
          <path d="M72 30l12 4M76 26l11 4" />
        </>
      )}
      {kind === "bag" && (
        <>
          <path d="M22 30h76l-6 40H28z" />
          <path d="M44 30c0-14 6-20 16-20s16 6 16 20" />
          <path d="M26 38h68" strokeDasharray="1 4" />
          <rect x="54" y="36" width="12" height="8" rx="1" />
        </>
      )}
      {kind === "luggage" && (
        <>
          <rect x="30" y="18" width="60" height="52" rx="4" />
          <path d="M50 18v-8h20v8" />
          <path d="M60 22v44" strokeDasharray="2 3" />
          <path d="M57 36h6v8h-6z" />
          <path d="M38 70v4M82 70v4" />
        </>
      )}
      {kind === "brush" && (
        <>
          <rect x="20" y="30" width="60" height="16" rx="3" />
          <path d="M26 46v12M34 46v12M42 46v12M50 46v12M58 46v12M66 46v12M74 46v12" />
          <path d="M80 38h22" />
        </>
      )}
    </svg>
  );
}

/** Decorative hairline with a stitch running along it. */
export function StitchRule({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  return (
    <svg viewBox="0 0 400 8" preserveAspectRatio="none" className={`stitch-rule decor block h-2 w-full ${className ?? ""}`} aria-hidden="true" focusable="false">
      <path d="M0 4H400" className={tone === "dark" ? "stroke-brass/70" : "stroke-saddle/40"} strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
