/** Pexels CDN — optimized for mobile cards (400×300 to reduce memory usage). */
export const pexels = (photoId: number) =>
  `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop`;

/** High-res Pexels for detail pages. */
export const pexelsLarge = (photoId: number) =>
  `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=900&h=600&fit=crop`;

/** Legacy Unsplash helper (only use IDs verified to load). */
export const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

export const galleryPexels = (...ids: number[]) => ids.map(pexels);

/** @deprecated Use pexels() for new entries — kept for raw data files. */
export const img = unsplash;
export const gallery = (...ids: string[]) => ids.map(unsplash);

/**
 * Local card images disabled — require() calls for 66 images caused
 * Home page crashes in Expo Go due to memory pressure.
 *
 * Local images in assets/images/for_cards/ are available for production
 * builds (eas build) where they won't cause memory issues.
 *
 * To re-enable for production builds, uncomment the require() mappings below.
 */
export const cardImages: Record<string, number> = {};

export const cardGalleries: Record<string, number[]> = {};

/*
 * PRODUCTION-ONLY: Uncomment these when building with EAS (not Expo Go).
 *
 * export const cardImages: Record<string, number> = {
 *   'vehicle-tesla-model-s': require('@/assets/images/for_cards/tesla-model-s.jpg'),
 *   'vehicle-porsche-911': require('@/assets/images/for_cards/Porsche911.jpg'),
 *   // ... (31 total main images)
 * };
 *
 * export const cardGalleries: Record<string, number[]> = {
 *   'vehicle-tesla-model-s': [require('@/assets/images/for_cards/tesla-model-s-1.jpg')],
 *   // ... (35 total gallery images)
 * };
 */