/**
 * Before/after gallery. Stays EMPTY until the owner supplies real image pairs
 * with customer consent/releases. Never add stock or generated images here.
 * When empty, the home page omits the gallery section entirely.
 */
export interface GalleryPair {
  id: string;
  before: { src: string; width: number; height: number };
  after: { src: string; width: number; height: number };
  /** Message key for localized alt text + caption under `gallery.items.<id>`. */
  consentRecordRef: string;
  ownerApproved: boolean;
}

export const gallery: readonly GalleryPair[] = [];

export const approvedGallery = gallery.filter((g) => g.ownerApproved);
