import { pexels } from '@/data/images';
import { applyItemImages } from '@/data/itemImages';
import { accessoryItems } from '@/data/items-accessories';
import { cameraItems } from '@/data/items-cameras';
import { lensItems } from '@/data/items-lenses';
import { lightingItems } from '@/data/items-lighting';
import type { BrowseCategory, ContentItem, ContentType } from '@/types';

const coreItems: ContentItem[] = [
  {
    id: 'camera-sony-a1',
    type: 'camera',
    title: 'Sony A1',
    subtitle: 'Full-Frame Mirrorless · Sony',
    description:
      'Sony\'s ultimate flagship with a 50MP stacked sensor, 30fps burst, and 8K video — the most versatile professional camera ever made.',
    imageUrl: pexels(1766838),
    category: 'mirrorless',
    brand: 'Sony',
    featured: true,
    specifications: [
      { label: 'Sensor', value: '50MP Stacked CMOS' },
      { label: 'ISO Range', value: '100–32000' },
      { label: 'AF Points', value: '759 phase-detect' },
      { label: 'Video', value: '8K 30p / 4K 120p' },
      { label: 'Burst', value: '30 fps' },
      { label: 'EVF', value: '9.44M-dot OLED' },
    ],
    facts: [
      {
        id: 'f1',
        title: 'Stacked sensor breakthrough',
        description: '50MP resolution with zero blackout at 30fps — previously impossible.',
      },
    ],
    timeline: [
      { year: 2021, title: 'A1 launched', description: 'Sony\'s most ambitious camera.' },
    ],
    tags: ['mirrorless', 'sony', 'flagship', '8k', 'professional'],
  },
  {
    id: 'camera-canon-r6ii',
    type: 'camera',
    title: 'Canon EOS R6 Mark II',
    subtitle: 'Full-Frame Mirrorless · Canon',
    description:
      'A versatile hybrid camera with 24MP, 40fps electronic shutter, and class-leading autofocus — perfect for enthusiasts and pros alike.',
    imageUrl: pexels(1983037),
    category: 'mirrorless',
    brand: 'Canon',
    featured: true,
    specifications: [
      { label: 'Sensor', value: '24MP Full-Frame CMOS' },
      { label: 'ISO Range', value: '100–102400' },
      { label: 'AF Points', value: '1,053 areas' },
      { label: 'Video', value: '4K 60p' },
      { label: 'Burst', value: '40 fps (electronic)' },
      { label: 'Stabilization', value: 'Up to 8 stops IBIS' },
    ],
    facts: [
      {
        id: 'f1',
        title: 'Subject detection AF',
        description: 'AI-powered detection for people, animals, vehicles, and more.',
      },
    ],
    timeline: [
      { year: 2022, title: 'R6 Mark II launched', description: 'Significant upgrade over the original R6.' },
    ],
    tags: ['mirrorless', 'canon', 'hybrid', 'autofocus', 'enthusiast'],
  },
  {
    id: 'lens-sony-70200gm2',
    type: 'lens',
    title: 'Sony FE 70-200mm f/2.8 GM OSS II',
    subtitle: 'Telephoto Zoom · Sony E-mount',
    description:
      'Sony\'s lightest 70-200mm f/2.8 with exceptional sharpness, fast AF, and advanced optical stabilization — a telephoto masterpiece.',
    imageUrl: pexels(273209),
    category: 'telephoto',
    brand: 'Sony',
    featured: true,
    specifications: [
      { label: 'Mount', value: 'Sony E-mount' },
      { label: 'Focal Length', value: '70-200mm' },
      { label: 'Aperture', value: 'f/2.8 constant' },
      { label: 'Elements', value: '17 elements / 14 groups' },
      { label: 'Weight', value: '1045g' },
      { label: 'OSS', value: 'Optical SteadyShot' },
    ],
    facts: [
      {
        id: 'f1',
        title: '29% lighter',
        description: 'Significantly lighter than the previous generation.',
      },
    ],
    timeline: [
      { year: 2021, title: 'GM II released', description: 'Complete optical redesign.' },
    ],
    tags: ['telephoto', 'zoom', 'sony', 'gm', 'sports'],
  },
  {
    id: 'lens-canon-rf2470',
    type: 'lens',
    title: 'Canon RF 24-70mm f/2.8L IS USM',
    subtitle: 'Standard Zoom · Canon RF-mount',
    description:
      'Canon\'s professional standard zoom with image stabilization and L-series optics — the essential workhorse lens for RF shooters.',
    imageUrl: pexels(996512),
    category: 'zoom',
    brand: 'Canon',
    specifications: [
      { label: 'Mount', value: 'Canon RF-mount' },
      { label: 'Focal Length', value: '24-70mm' },
      { label: 'Aperture', value: 'f/2.8 constant' },
      { label: 'IS', value: '5 stops' },
      { label: 'Weight', value: '900g' },
      { label: 'Filter', value: '82mm' },
    ],
    facts: [
      {
        id: 'f1',
        title: 'Control ring',
        description: 'Customizable control ring for quick settings adjustment.',
      },
    ],
    timeline: [
      { year: 2019, title: 'RF 24-70mm launched', description: 'First pro standard zoom for RF system.' },
    ],
    tags: ['zoom', 'canon', 'standard', 'l-series', 'professional'],
  },
  {
    id: 'lighting-profoto-b10x',
    type: 'lighting',
    title: 'Profoto B10X Plus',
    subtitle: 'Battery Strobe · Profoto',
    description:
      'A compact 500Ws battery strobe with continuous LED modeling light and TTL — premium portable lighting for professionals.',
    imageUrl: pexels(1366919),
    category: 'strobe',
    brand: 'Profoto',
    featured: true,
    specifications: [
      { label: 'Power', value: '500Ws' },
      { label: 'Battery', value: '200 flashes' },
      { label: 'Recycle Time', value: '0.05–2.2s' },
      { label: 'Modeling Light', value: '65W LED' },
      { label: 'Weight', value: '1.9kg' },
      { label: 'TTL', value: 'Yes (Canon, Nikon, Sony, Fuji)' },
    ],
    facts: [
      {
        id: 'f1',
        title: 'App control',
        description: 'Full control via Profoto app including power and modeling light.',
      },
    ],
    timeline: [
      { year: 2022, title: 'B10X Plus launched', description: 'Enhanced version with more power.' },
    ],
    tags: ['strobe', 'profoto', 'battery', 'premium', 'ttl'],
  },
  {
    id: 'accessory-peak-design-tripod',
    type: 'accessory',
    title: 'Peak Design Travel Tripod',
    subtitle: 'Carbon Fiber Tripod · Peak Design',
    description:
      'A revolutionary compact travel tripod that folds to the diameter of a water bottle — the ultimate tripod for photographers on the go.',
    imageUrl: pexels(1595391),
    category: 'tripod',
    brand: 'Peak Design',
    featured: true,
    specifications: [
      { label: 'Material', value: 'Carbon fiber (aluminum also available)' },
      { label: 'Max Height', value: '152cm' },
      { label: 'Folded', value: '39cm' },
      { label: 'Weight', value: '1.29kg' },
      { label: 'Load Capacity', value: '9.1kg' },
      { label: 'Head', value: 'Integrated low-profile ball head' },
    ],
    facts: [
      {
        id: 'f1',
        title: 'No dead space',
        description: 'Triangular leg design eliminates wasted space when folded.',
      },
    ],
    timeline: [
      { year: 2019, title: 'Travel Tripod launched', description: 'Kickstarter phenomenon with $12M+ raised.' },
    ],
    tags: ['tripod', 'peak-design', 'travel', 'carbon-fiber', 'compact'],
  },
];

const rawContentItems: ContentItem[] = [
  ...coreItems,
  ...cameraItems,
  ...lensItems,
  ...lightingItems,
  ...accessoryItems,
];

export const contentItems: ContentItem[] = applyItemImages(rawContentItems);

export const browseCategories: BrowseCategory[] = [
  // Cameras
  { id: 'cat-mirrorless', label: 'Mirrorless', icon: 'camera', type: 'camera', filterValue: 'mirrorless' },
  { id: 'cat-dslr', label: 'DSLR', icon: 'camera', type: 'camera', filterValue: 'dslr' },
  { id: 'cat-compact', label: 'Compact', icon: 'camera', type: 'camera', filterValue: 'compact' },
  { id: 'cat-medium-format', label: 'Medium Format', icon: 'camera', type: 'camera', filterValue: 'medium-format' },
  { id: 'cat-film', label: 'Film', icon: 'camera', type: 'camera', filterValue: 'film' },
  { id: 'cat-drone', label: 'Drone', icon: 'airplane', type: 'camera', filterValue: 'drone' },
  { id: 'cat-action', label: 'Action', icon: 'videocam', type: 'camera', filterValue: 'action' },
  // Lenses
  { id: 'cat-prime', label: 'Prime Lenses', icon: 'eye', type: 'lens', filterValue: 'prime' },
  { id: 'cat-zoom', label: 'Zoom Lenses', icon: 'resize', type: 'lens', filterValue: 'zoom' },
  { id: 'cat-wide-angle', label: 'Wide Angle', icon: 'expand', type: 'lens', filterValue: 'wide-angle' },
  { id: 'cat-telephoto', label: 'Telephoto', icon: 'telescope', type: 'lens', filterValue: 'telephoto' },
  { id: 'cat-macro', label: 'Macro', icon: 'bug', type: 'lens', filterValue: 'macro' },
  // Lighting
  { id: 'cat-strobe', label: 'Strobes', icon: 'flash', type: 'lighting', filterValue: 'strobe' },
  { id: 'cat-continuous', label: 'Continuous', icon: 'bulb', type: 'lighting', filterValue: 'continuous' },
  { id: 'cat-speedlight', label: 'Speedlights', icon: 'flash', type: 'lighting', filterValue: 'speedlight' },
  { id: 'cat-led-panel', label: 'LED Panels', icon: 'grid', type: 'lighting', filterValue: 'led-panel' },
  { id: 'cat-reflector', label: 'Reflectors', icon: 'sunny', type: 'lighting', filterValue: 'reflector' },
  // Accessories
  { id: 'cat-tripod', label: 'Tripods', icon: 'podium', type: 'accessory', filterValue: 'tripod' },
  { id: 'cat-bag', label: 'Bags', icon: 'briefcase', type: 'accessory', filterValue: 'bag' },
  { id: 'cat-gimbal', label: 'Gimbals', icon: 'videocam', type: 'accessory', filterValue: 'gimbal' },
  { id: 'cat-filter', label: 'Filters', icon: 'layers', type: 'accessory', filterValue: 'filter' },
  { id: 'cat-monitor', label: 'Monitors', icon: 'desktop', type: 'accessory', filterValue: 'monitor' },
  { id: 'cat-microphone', label: 'Microphones', icon: 'mic', type: 'accessory', filterValue: 'microphone' },
  { id: 'cat-memory-card', label: 'Memory Cards', icon: 'save', type: 'accessory', filterValue: 'memory-card' },
  // Brands
  { id: 'brand-sony', label: 'Sony', icon: 'logo-sony', type: 'region', filterValue: 'Sony' },
  { id: 'brand-canon', label: 'Canon', icon: 'logo-canon', type: 'region', filterValue: 'Canon' },
  { id: 'brand-nikon', label: 'Nikon', icon: 'logo-nikon', type: 'region', filterValue: 'Nikon' },
  { id: 'brand-fujifilm', label: 'Fujifilm', icon: 'logo-fujifilm', type: 'region', filterValue: 'Fujifilm' },
];

export type HomeSection = {
  id: string;
  title: string;
  type?: ContentType;
  featured?: boolean;
};

export const homeSections: HomeSection[] = [
  { id: 'featured', title: 'Featured gear', featured: true },
  { id: 'cameras', title: 'Cameras', type: 'camera' },
  { id: 'lenses', title: 'Lenses', type: 'lens' },
  { id: 'lighting', title: 'Lighting', type: 'lighting' },
  { id: 'accessories', title: 'Accessories', type: 'accessory' },
];

export function getContentById(id: string): ContentItem | undefined {
  return contentItems.find((item) => item.id === id);
}

export function searchContent(query: string, typeFilter?: ContentType): ContentItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return contentItems.filter((i) => !typeFilter || i.type === typeFilter);

  return contentItems.filter((item) => {
    if (typeFilter && item.type !== typeFilter) return false;
    const haystack = [
      item.title,
      item.subtitle,
      item.description,
      item.brand,
      item.category,
      ...item.tags,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function filterContent(options: {
  category?: string;
  type?: ContentType;
  region?: string;
  brand?: string;
  featured?: boolean;
}): ContentItem[] {
  return contentItems.filter((item) => {
    if (options.featured && !item.featured) return false;
    if (options.type && item.type !== options.type) return false;
    if (options.region && item.region !== options.region) return false;
    if (options.brand && item.brand !== options.brand) return false;
    if (options.category && item.category !== options.category) return false;
    return true;
  });
}

export function getItemsForHomeSection(section: HomeSection, limit = 8): ContentItem[] {
  let pool: ContentItem[];
  if (section.featured) pool = filterContent({ featured: true });
  else if (section.type) pool = filterContent({ type: section.type });
  else pool = [...contentItems];

  // Newer items are appended last — show them first on Home.
  return [...pool].reverse().slice(0, limit);
}

export function getTotalContentCount() {
  return contentItems.length;
}

export function getRelatedContent(item: ContentItem, limit = 6): ContentItem[] {
  const seen = new Set<string>([item.id]);
  const result: ContentItem[] = [];

  const add = (candidate: ContentItem | undefined) => {
    if (!candidate || seen.has(candidate.id) || result.length >= limit) return;
    seen.add(candidate.id);
    result.push(candidate);
  };

  for (const id of item.relatedIds ?? []) {
    add(getContentById(id));
  }

  const tagSet = new Set(item.tags);
  for (const other of contentItems) {
    if (result.length >= limit) break;
    if (other.tags.some((t) => tagSet.has(t))) add(other);
  }

  return result;
}

export function getRandomTrivia(): { item: ContentItem; trivia: NonNullable<ContentItem['trivia']> } | null {
  const withTrivia = contentItems.filter((i) => i.trivia);
  if (!withTrivia.length) return null;
  const item = withTrivia[Math.floor(Math.random() * withTrivia.length)];
  return item.trivia ? { item, trivia: item.trivia } : null;
}

export function getExploreStats() {
  return [
    { id: 'cameras', label: 'Cameras', icon: 'camera' as const, type: 'camera' as ContentType },
    { id: 'lenses', label: 'Lenses', icon: 'eye' as const, type: 'lens' as ContentType },
    { id: 'lighting', label: 'Lighting', icon: 'flash' as const, type: 'lighting' as ContentType },
    { id: 'accessories', label: 'Accessories', icon: 'briefcase' as const, type: 'accessory' as ContentType },
  ].map((s) => ({
    ...s,
    count: filterContent({ type: s.type }).length,
  }));
}