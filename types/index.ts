export type ContentType = 'camera' | 'lens' | 'lighting' | 'accessory';

export type CameraCategory =
  | 'mirrorless'
  | 'dslr'
  | 'compact'
  | 'medium-format'
  | 'film'
  | 'drone'
  | 'action'
  | 'smartphone';

export type LensCategory =
  | 'prime'
  | 'zoom'
  | 'wide-angle'
  | 'telephoto'
  | 'macro'
  | 'fisheye'
  | 'tilt-shift'
  | 'anamorphic';

export type LightingCategory =
  | 'strobe'
  | 'continuous'
  | 'speedlight'
  | 'softbox'
  | 'umbrella'
  | 'reflector'
  | 'led-panel'
  | 'ring-light';

export type AccessoryCategory =
  | 'tripod'
  | 'filter'
  | 'bag'
  | 'gimbal'
  | 'monitor'
  | 'microphone'
  | 'memory-card'
  | 'battery-grip';

export type GearBrand =
  | 'Sony'
  | 'Canon'
  | 'Nikon'
  | 'Fujifilm'
  | 'Hasselblad'
  | 'Leica'
  | 'Ricoh'
  | 'DJI'
  | 'Sigma'
  | 'Tamron'
  | 'Godox'
  | 'Profoto'
  | 'Manfrotto'
  | 'Peak Design'
  | string;

export type Region = 'global' | 'europe' | 'asia' | 'americas' | 'africa' | 'oceania';

export interface TimelineEvent {
  year: number;
  title: string;
  description: string;
}

export interface Fact {
  id: string;
  title: string;
  description: string;
}

export interface Specification {
  label: string;
  value: string;
}

export interface Trivia {
  question: string;
  answer: string;
}

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string | number;
  gallery?: (string | number)[];
  category: string;
  region?: Region;
  brand?: string;
  featured?: boolean;
  specifications: Specification[];
  facts: Fact[];
  timeline: TimelineEvent[];
  tags: string[];
  trivia?: Trivia | Trivia[];
  relatedIds?: string[];
}

export interface BrowseCategory {
  id: string;
  label: string;
  icon: string;
  type: 'camera' | 'lens' | 'lighting' | 'accessory' | 'region';
  filterValue: string;
}

// ─── Profile Types ───────────────────────────────────────────────

export type AccountVisibility = 'public' | 'private' | 'hidden';
export type AppTheme = 'light' | 'dark' | 'system';
export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
export type VerificationStatus = 'verified' | 'pending' | 'unverified';

export interface UserProfile {
  // Identity & Public Details
  displayName: string;
  username: string;
  firstName: string;
  lastName: string;
  bio: string;
  photoURL?: string;
  verificationStatus: VerificationStatus;

  // Contact & Account Credentials
  email: string;
  emailVerified: boolean;
  phone?: string;
  phoneVerified: boolean;

  // Preferences & App Settings
  theme: AppTheme;
  language: string;
  timezone: string;
  dateFormat: DateFormat;
  currency: string;
  metricUnits: boolean;

  // Privacy & Authorization Control
  visibility: AccountVisibility;
  allowProfileDiscovery: boolean;
  showActivityStatus: boolean;

  // Notifications Hub
  notifications: NotificationPreferences;

  // OAuth Connections
  connectedAccounts: ConnectedAccount[];

  // Metadata
  createdAt?: number;
  updatedAt?: number;
}

export interface NotificationPreferences {
  pushEnabled: boolean;
  emailDigests: boolean;
  smsAlerts: boolean;
  marketingUpdates: boolean;
  transactionalAlerts: boolean;
  securityAlerts: boolean;
  contentUpdates: boolean;
  communityNotifications: boolean;
}

export interface ConnectedAccount {
  provider: 'google' | 'apple' | 'facebook' | 'github';
  connectedAt: number;
  email?: string;
  displayName?: string;
}

export interface ActiveSession {
  id: string;
  device: string;
  platform: string;
  location: string;
  ipAddress: string;
  lastActive: number;
  isCurrent: boolean;
}

export interface ProfileUpdatePayload {
  displayName?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  photoURL?: string;
  phone?: string;
  theme?: AppTheme;
  language?: string;
  timezone?: string;
  dateFormat?: DateFormat;
  currency?: string;
  metricUnits?: boolean;
  visibility?: AccountVisibility;
  allowProfileDiscovery?: boolean;
  showActivityStatus?: boolean;
  notifications?: Partial<NotificationPreferences>;
}

// ─── Chat & Messaging Types ──────────────────────────────────────

export type ChatType = 'direct' | 'group';
export type MessageType = 'text' | 'image' | 'poll';

export interface PollOption {
  text: string;
  votes: string[]; // array of user UIDs who voted
}

export interface PollData {
  question: string;
  options: PollOption[];
  createdBy: string;
  createdAt: number;
  isClosed: boolean;
  totalVotes: number;
}

export interface ChatMessage {
  id: string;
  senderUid: string;
  text: string;
  timestamp: number;
  readBy: string[];
  type?: MessageType;
  // Image attachment
  imageUrl?: string;
  imageWidth?: number;
  imageHeight?: number;
  // Poll
  poll?: PollData;
}

export interface Chat {
  id: string;
  type: ChatType;
  name: string;
  participants: string[];
  participantDetails: ChatParticipantDetails[];
  lastMessage?: {
    text: string;
    senderUid: string;
    timestamp: number;
  };
  createdAt: number;
  updatedAt: number;
  unreadCount?: Record<string, number>; // uid -> unread count
}

export interface ChatParticipantDetails {
  uid: string;
  displayName: string;
  photoURL?: string;
  email?: string;
}

export interface UserSearchResult {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
}

// ─── Notification Types ──────────────────────────────────────────

export type NotificationType =
  | 'message'
  | 'favorite'
  | 'system'
  | 'update'
  | 'reminder'
  | 'social';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  icon?: string;
  iconColor?: string;
  timestamp: number;
  read: boolean;
  actionUrl?: string;
  metadata?: Record<string, any>;
}
