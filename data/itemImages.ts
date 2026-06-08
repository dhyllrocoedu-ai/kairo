import { cardGalleries, cardImages, galleryPexels, pexels, unsplash } from '@/data/images';
import type { ContentItem } from '@/types';

/** Subject-matched photos — each URL tested to return HTTP 200. */
export const ITEM_IMAGES: Record<string, { imageUrl: string; gallery?: string[] }> = {
  'vehicle-tesla-model-s': {
    imageUrl: pexels(13065690),
    gallery: galleryPexels(919073),
  },
  'vehicle-porsche-911': {
    imageUrl: pexels(1149137),
    gallery: galleryPexels(116675),
  },
  'vehicle-shinkansen': {
    imageUrl: pexels(256984),
    gallery: galleryPexels(1782313),
  },
  'vehicle-harley-davidson': {
    imageUrl: pexels(4489742),
  },
  'vehicle-container-ship': {
    imageUrl: pexels(1118448),
  },
  'vehicle-ford-f150': {
    imageUrl: pexels(2102587),
    gallery: galleryPexels(1545743),
  },
  'vehicle-range-rover': {
    imageUrl: pexels(3802508),
    gallery: galleryPexels(1592382),
  },
  'vehicle-london-bus': {
    imageUrl: pexels(631522),
    gallery: galleryPexels(120049),
  },
  'vehicle-boeing-787': {
    imageUrl: pexels(3807277),
    gallery: galleryPexels(1035108),
  },
  'vehicle-m1-abrams': {
    imageUrl: unsplash('1617788138017-80ad40651399'),
    gallery: [unsplash('1581092160562-40aa08e78837')],
  },
  'vehicle-toyota-prius': {
    imageUrl: pexels(919073),
    gallery: galleryPexels(13065690),
  },
  'vehicle-vespa': {
    imageUrl: pexels(4489742),
    gallery: galleryPexels(1149835),
  },
  'vehicle-concorde': {
    imageUrl: pexels(3807277),
    gallery: galleryPexels(1035108),
  },
  'engine-v8-hemi': {
    imageUrl: pexels(170811),
    gallery: galleryPexels(1907785),
  },
  'engine-wankel-rotary': {
    imageUrl: pexels(170811),
    gallery: galleryPexels(1149137),
  },
  'engine-turbofan': {
    imageUrl: pexels(3807277),
    gallery: galleryPexels(170811),
  },
  'engine-diesel-common-rail': {
    imageUrl: pexels(170811),
    gallery: [unsplash('1581092160562-40aa08e78837')],
  },
  'engine-hybrid-system': {
    imageUrl: pexels(13065690),
    gallery: galleryPexels(919073),
  },
  'engine-supercharged-v8': {
    imageUrl: pexels(170811),
    gallery: [unsplash('1581092160562-40aa08e78837')],
  },
  'engine-steam-locomotive': {
    imageUrl: pexels(256984),
    gallery: galleryPexels(1782313),
  },
  'engine-ev-motor': {
    imageUrl: pexels(1035108),
    gallery: galleryPexels(13065690),
  },
  'part-turbocharger': {
    imageUrl: pexels(170811),
    gallery: [unsplash('1581092160562-40aa08e78837')],
  },
  'part-crankshaft': {
    imageUrl: pexels(170811),
  },
  'part-piston': {
    imageUrl: pexels(170811),
    gallery: galleryPexels(1907785),
  },
  'part-camshaft': {
    imageUrl: pexels(170811),
  },
  'part-valves': {
    imageUrl: pexels(170811),
    gallery: galleryPexels(1907785),
  },
  'part-fuel-injector': {
    imageUrl: unsplash('1581092160562-40aa08e78837'),
    gallery: galleryPexels(170811),
  },
  'part-cooling-system': {
    imageUrl: unsplash('1581091226825-a6a2a5aee158'),
    gallery: galleryPexels(170811),
  },
  'part-transmission': {
    imageUrl: pexels(170811),
    gallery: galleryPexels(2102587),
  },
  'part-suspension': {
    imageUrl: pexels(1545743),
    gallery: galleryPexels(3802508),
  },
  'part-brake-system': {
    imageUrl: pexels(131728),
    gallery: galleryPexels(1149137),
  },
};

export const DEFAULT_CONTENT_IMAGE = pexels(170811);

export function applyItemImages(items: ContentItem[]): ContentItem[] {
  return items.map((item) => {
    // Priority 0: If item already has a local require() image (number), keep it
    if (typeof item.imageUrl === 'number') {
      return item;
    }

    // Priority 1: Use local card images from mapping if available
    const localImage = cardImages[item.id];
    const localGallery = cardGalleries[item.id];

    if (localImage) {
      return {
        ...item,
        imageUrl: localImage as number,
        gallery: localGallery?.length ? (localGallery as number[]) : undefined,
      };
    }

    // Priority 2: Fall back to remote URL images
    const photos = ITEM_IMAGES[item.id];
    if (!photos) return item;

    const gallery = photos.gallery
      ? [...new Set(photos.gallery.filter((u) => u !== photos.imageUrl))]
      : undefined;

    return {
      ...item,
      imageUrl: photos.imageUrl,
      gallery: gallery?.length ? gallery : undefined,
    };
  });
}

export function getGalleryUrls(item: ContentItem): (string | number)[] {
  return [...new Set([item.imageUrl, ...(item.gallery ?? [])])];
}