import { contentItems } from '@/data/content';
import { seedContentToFirestore } from '@/lib/firestore';
import type { ContentItem } from '@/types';

/**
 * Convert a ContentItem to a Firestore-compatible document.
 * Local image require() numbers are converted to empty strings
 * since Firestore can't store module references.
 */
function contentItemToFirestoreDoc(item: ContentItem): Record<string, unknown> {
  const doc: Record<string, unknown> = {
    id: item.id,
    type: item.type,
    title: item.title,
    subtitle: item.subtitle,
    description: item.description,
    imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : '',
    category: item.category,
    specifications: item.specifications,
    facts: item.facts,
    timeline: item.timeline,
    tags: item.tags,
  };

  if (item.gallery) {
    doc.gallery = item.gallery.map((g) => (typeof g === 'string' ? g : ''));
  }
  if (item.region) doc.region = item.region;
  if (item.brand) doc.brand = item.brand;
  if (item.featured) doc.featured = item.featured;
  if (item.trivia) doc.trivia = item.trivia;
  if (item.relatedIds) doc.relatedIds = item.relatedIds;

  return doc;
}

/**
 * Sync all local content items to Firestore.
 * Call this once from a dev screen or button to seed the database.
 */
export async function syncAllContentToFirestore(): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    const docs = contentItems.map(contentItemToFirestoreDoc);
    await seedContentToFirestore(docs);
    return { success: true, count: docs.length };
  } catch (e) {
    return {
      success: false,
      count: 0,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

/**
 * Get content items that have string image URLs (Firestore-compatible).
 * Items with local require() numbers are filtered out.
 */
export function getFirestoreCompatibleItems(): ContentItem[] {
  return contentItems.filter((item) => typeof item.imageUrl === 'string');
}