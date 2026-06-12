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
export type UserRole = 'user' | 'moderator' | 'admin';

export interface UserProfile {
  // Identity & Public Details
  displayName: string;
  username: string;
  firstName: string;
  lastName: string;
  bio: string;
  photoURL?: string;
  verificationStatus: VerificationStatus;
  role?: UserRole;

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
  blockedUsers?: string[];

  // Notifications Hub
  notifications: NotificationPreferences;

  // OAuth Connections
  connectedAccounts: ConnectedAccount[];

  // Presence
  isOnline?: boolean;
  lastSeen?: number;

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
  // Reactions: emoji -> array of user UIDs who reacted
  reactions?: Record<string, string[]>;
  // Reply-to (quoted message)
  replyTo?: {
    messageId: string;
    senderUid: string;
    text: string;
  };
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
  deletedFor?: string[]; // uids who soft-deleted this chat
}

export interface ChatParticipantDetails {
  uid: string;
  displayName: string;
  photoURL?: string;
  email?: string;
  isOnline?: boolean;
  lastSeen?: number;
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

// ─── Admin & Moderation Types ────────────────────────────────────

export type FeedbackType = 'bug' | 'feature' | 'general' | 'support';
export type FeedbackStatus = 'open' | 'in-progress' | 'resolved' | 'closed';

export interface Feedback {
  id: string;
  userId: string;
  userName: string;
  userEmail?: string;
  type: FeedbackType;
  subject: string;
  message: string;
  status: FeedbackStatus;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  adminReply?: string;
  adminReplyAt?: any; // Timestamp
  resolvedBy?: string;
  resolvedAt?: any; // Timestamp
  createdAt: any; // Timestamp
  updatedAt: any; // Timestamp
}

export type ReportReason = 
  | 'spam'
  | 'harassment'
  | 'hate-speech'
  | 'nudity'
  | 'violence'
  | 'misinformation'
  | 'copyright'
  | 'other';

export type ReportTargetType = 'post' | 'comment' | 'user';
export type ReportStatus = 'pending' | 'reviewed' | 'action-taken' | 'dismissed';

export interface ContentReport {
  id: string;
  reportedBy: string;
  reportedByName: string;
  targetId: string; // postId, commentId, or userId
  targetType: ReportTargetType;
  reason: ReportReason;
  description?: string;
  status: ReportStatus;
  reviewedBy?: string; // admin/mod uid
  reviewedAt?: any; // Timestamp
  actionTaken?: 'none' | 'content-removed' | 'user-warned' | 'user-banned';
  createdAt: any; // Timestamp
}

export interface AdminStats {
  totalUsers: number;
  totalPosts: number;
  totalComments: number;
  openFeedback: number;
  pendingReports: number;
  activeUsers24h: number;
}
