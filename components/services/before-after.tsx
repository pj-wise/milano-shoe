"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import type { GalleryPair } from "@/lib/business/gallery";

/**
 * Accessible before/after comparison: a native range input (keyboard + screen reader friendly)
 * with a static side-by-side alternative. Only rendered for owner-approved, consented pairs.
 */
export function BeforeAfter({ pair, alt }: { pair: GalleryPair; alt: { before: string; after: string; caption: string } }) {
  const t = useTranslations("gallery");
  const [pos, setPos] = useState(50);
  const [sideBySide, setSideBySide] = useState(false);
  const id = useId();

  return (
    <figure className="flex flex-col gap-4">
      {sideBySide ? (
        <div className="grid grid-cols-2 gap-2">
          {(["before", "after"] as const).map((k) => (
            <div key={k}>
              <Image src={pair[k].src} width={pair[k].width} height={pair[k].height} alt={alt[k]} loading="lazy" sizes="(min-width: 1024px) 30vw, 50vw" />
              <p className="t-small mt-1">{t(k)}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-panel">
          <Image src={pair.after.src} width={pair.after.width} height={pair.after.height} alt={alt.after} loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw" />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <Image src={pair.before.src} width={pair.before.width} height={pair.before.height} alt={alt.before} loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          <div aria-hidden="true" className="absolute inset-y-0 w-px bg-white" style={{ left: `${pos}%` }} />
          <label htmlFor={id} className="sr-only">
            {t("slider")}
          </label>
          <input
            id={id}
            type="range"
            min={0}
            max={100}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            className="absolute inset-x-0 bottom-3 mx-auto w-[90%] accent-saddle"
          />
        </div>
      )}
      <figcaption className="t-small text-muted">{alt.caption}</figcaption>
      <button type="button" className="btn btn-outline self-start" onClick={() => setSideBySide((s) => !s)}>
        {sideBySide ? t("showSlider") : t("showSideBySide")}
      </button>
    </figure>
  );
}
