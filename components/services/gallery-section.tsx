import { getTranslations } from "next-intl/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { approvedGallery } from "@/lib/business/gallery";
import { BeforeAfter } from "./before-after";

/**
 * Renders nothing until real, consented, owner-approved image pairs exist in lib/business/gallery.ts
 * AND each has localized alt text + caption under messages `gallery.items.<id>.{before,after,caption}`.
 */
export async function GallerySection() {
  const t = await getTranslations("gallery");
  const pairs = approvedGallery.filter((p) => t.has(`items.${p.id}.caption` as never));
  if (pairs.length === 0) return null;
  return (
    <section aria-labelledby="gallery-title" className="site-container py-20 lg:py-28">
      <SectionHeading id="gallery-title" eyebrow={t("eyebrow")} title={t("title")} className="mb-12" />
      <div className="grid gap-12 md:grid-cols-2">
        {pairs.map((p) => (
          <BeforeAfter
            key={p.id}
            pair={p}
            alt={{
              before: t(`items.${p.id}.before` as never),
              after: t(`items.${p.id}.after` as never),
              caption: t(`items.${p.id}.caption` as never),
            }}
          />
        ))}
      </div>
    </section>
  );
}
