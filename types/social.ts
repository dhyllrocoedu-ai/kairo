import { GeoPoint, Timestamp } from 'firebase/firestore';

// ─── Post Types ───────────────────────────────────────────────────

export type PostCategory =
  | 'landscape'
  | 'portrait'
  | 'street'
  | 'macro'
  | 'wildlife'
  | 'architecture'
  | 'night'
  | 'film'
  | 'cinematography'
  | 'drone'
  | 'product'
  | 'other';

// Post visibility control
export type PostVisibility = 'public' | 'followers' | 'friends' | 'friends_except' | 'custom' | 'private';

export interface Post {
  id: string;
  authorUid: string;
  authorName: string;
  authorPhoto?: string;
  images: string[]; // Firebase Storage URLs
  caption: string;
  tags: string[];
  category: PostCategory;
  gear?: string; // Camera equipment used
  location?: GeoPoint; // Optional geo-location
  locationName?: string; // Human-readable location name
  linkedItemId?: string; // Link to existing gear item (camera/lens/lighting/accessory)
  // Visibility control
  visibility: PostVisibility;
  excludedUids?: string[]; // For 'friends_except' - UIDs to exclude
  includedUids?: string[]; // For 'custom' - specific UIDs who can see
  // EXIF data
  cameraModel?: string;
  lensModel?: string;
  iso?: number;
  aperture?: string; // e.g., "f/2.8"
  shutterSpeed?: string; // e.g., "1/250"
  focalLength?: string; // e.g., "50mm"
  likesCount: number;
  likedBy: string[]; // Array of UIDs who liked
  savesCount: number;
  savedBy: string[]; // Array of UIDs who saved/bookmarked
  commentsCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type PostCreatePayload = Omit<
  Post,
  'id' | 'likesCount' | 'likedBy' | 'savesCount' | 'savedBy' | 'commentsCount' | 'createdAt' | 'updatedAt'
>;

// ─── Comment Types ────────────────────────────────────────────────

export interface Comment {
  id: string;
  postId: string;
  authorUid: string;
  authorName: string;
  authorPhoto?: string;
  text: string;
  parentId?: string; // For threaded replies (undefined = top-level)
  likesCount: number;
  likedBy: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CommentCreatePayload = Omit<
  Comment,
  'id' | 'likesCount' | 'likedBy' | 'createdAt' | 'updatedAt'
>;

// ─── Group Types ──────────────────────────────────────────────────

export type GroupType = 'photo-walk' | 'workshop' | 'challenge' | 'community';

export interface Group {
  id: string;
  type: GroupType;
  name: string;
  description: string;
  coverPhoto?: string;
  members: string[]; // Array of UIDs
  admins: string[]; // Array of UIDs
  memberCount: number;
  // Group-specific
  region?: string; // e.g., "Manila", "Tokyo"
  niche?: string; // e.g., "Street Photography", "Landscape Masters"
  // Event-specific
  location?: GeoPoint;
  locationName?: string;
  eventTime?: Timestamp;
  pinnedMessage?: string;
  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastMessage?: {
    text: string;
    senderUid: string;
    timestamp: Timestamp;
  };
}

export type GroupCreatePayload = Omit<
  Group,
  'id' | 'members' | 'memberCount' | 'createdAt' | 'updatedAt' | 'lastMessage'
>;

// ─── Upload Types ─────────────────────────────────────────────────

export interface UploadProgress {
  postId?: string;
  status: 'uploading' | 'processing' | 'complete' | 'error';
  progress: number; // 0-100
  error?: string;
}

// ─── Feed Query Types ─────────────────────────────────────────────

export interface FeedQuery {
  category?: PostCategory;
  gear?: string;
  tag?: string;
  authorUid?: string;
  nearLocation?: GeoPoint;
  radiusKm?: number;
  sortBy?: 'newest' | 'popular' | 'trending';
  limit?: number;
  startAfter?: any; // For pagination
}

// ─── Category Display Config ──────────────────────────────────────

export const POST_CATEGORIES: { value: PostCategory; label: string; icon: string }[] = [
  { value: 'landscape', label: 'Landscape', icon: 'image' },
  { value: 'portrait', label: 'Portrait', icon: 'person' },
  { value: 'street', label: 'Street', icon: 'walk' },
  { value: 'macro', label: 'Macro', icon: 'bug' },
  { value: 'wildlife', label: 'Wildlife', icon: 'paw' },
  { value: 'architecture', label: 'Architecture', icon: 'business' },
  { value: 'night', label: 'Night', icon: 'moon' },
  { value: 'film', label: 'Film', icon: 'film' },
  { value: 'cinematography', label: 'Cinematography', icon: 'videocam' },
  { value: 'drone', label: 'Drone', icon: 'airplane' },
  { value: 'product', label: 'Product', icon: 'cube' },
  { value: 'other', label: 'Other', icon: 'images' },
];

// ─── Collection/Album Types ───────────────────────────────────────

export type CollectionVisibility = 'public' | 'private' | 'unlisted';

export interface Collection {
  id: string;
  ownerUid: string;
  title: string;
  description: string;
  coverImage?: string; // First post image or custom upload
  postIds: string[]; // Ordered list of post IDs
  postCount: number;
  visibility: CollectionVisibility;
  tags: string[];
  likesCount: number;
  likedBy: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CollectionCreatePayload = Omit<
  Collection,
  'id' | 'postCount' | 'likesCount' | 'likedBy' | 'createdAt' | 'updatedAt'
>;

// ─── Gear Profile Types ───────────────────────────────────────────

export interface GearItem {
  id: string; // Unique ID for this user's gear entry
  contentItemId?: string; // Link to gear database item
  customName?: string; // For gear not in database
  category: 'camera' | 'lens' | 'lighting' | 'accessory' | 'software';
  brand?: string;
  model?: string;
  acquiredDate?: string; // ISO date
  isPrimary: boolean; // Primary gear vs backup
  notes?: string;
  imageUrl?: string;
}

export interface GearProfile {
  uid: string;
  items: GearItem[];
  favoriteCamera?: string;
  favoriteLens?: string;
  shootingStyle?: string; // e.g., "Street", "Landscape", "Portrait"
  experienceLevel?: 'beginner' | 'intermediate' | 'advanced' | 'professional';
  updatedAt: Timestamp;
}
