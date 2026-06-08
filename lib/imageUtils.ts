/**
 * Image utilities for base64 storage in Firestore.
 * Uses expo-image-picker's built-in compression (quality option) instead of expo-image-manipulator.
 */

/**
 * Convert an image URI to a base64 string.
 * Uses XMLHttpRequest to fetch the blob, then FileReader to convert to base64.
 */
export async function imageUriToBase64(uri: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = () => {
      if (xhr.status === 200 || xhr.status === 0) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          // Remove the data URI prefix (data:image/jpeg;base64,) to save space in Firestore
          const base64Data = base64.split(',')[1] || base64;
          resolve(base64Data);
        };
        reader.onerror = () => reject(new Error('Failed to convert image to base64'));
        reader.readAsDataURL(xhr.response as Blob);
      } else {
        reject(new Error(`Failed to load image: HTTP ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error('Failed to load image from URI'));
    xhr.responseType = 'blob';
    xhr.open('GET', uri, true);
    xhr.send(null);
  });
}

/**
 * Convert a base64 string back to a data URI for display in Image components.
 */
export function base64ToImageUri(base64: string): string {
  // Check if it already has the data URI prefix
  if (base64.startsWith('data:')) {
    return base64;
  }
  return `data:image/jpeg;base64,${base64}`;
}

/**
 * Convert multiple image URIs to base64 strings for Firestore storage.
 * Note: Images should already be compressed via expo-image-picker's quality option.
 */
export async function prepareImagesForFirestore(
  uris: string[],
  onProgress?: (progress: number) => void,
): Promise<string[]> {
  const base64Images: string[] = [];

  for (let i = 0; i < uris.length; i++) {
    const base64 = await imageUriToBase64(uris[i]);
    base64Images.push(base64);
    onProgress?.(Math.round(((i + 1) / uris.length) * 100));
  }

  return base64Images;
}

/**
 * Estimate the size of a base64 string in bytes.
 */
export function estimateBase64Size(base64: string): number {
  // Base64 encoded data is approximately 4/3 the size of the original
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

/**
 * Check if a string is a base64 encoded image (vs a URL).
 */
export function isBase64Image(str: string): boolean {
  return str.startsWith('data:image') || (!str.startsWith('http') && !str.startsWith('file://') && str.length > 100);
}