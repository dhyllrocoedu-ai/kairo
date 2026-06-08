/** Stable list keys when URLs or fact ids may repeat across items. */
export function galleryKey(itemId: string, index: number) {
  return `${itemId}-gallery-${index}`;
}

export function factKey(itemId: string, factId: string) {
  return `${itemId}-fact-${factId}`;
}

export function specKey(itemId: string, label: string, index: number) {
  return `${itemId}-spec-${index}-${label}`;
}

export function tagKey(itemId: string, tag: string, index: number) {
  return `${itemId}-tag-${index}-${tag}`;
}
