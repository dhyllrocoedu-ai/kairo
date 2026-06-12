import { firebaseConfig, isFirebaseConfigured } from '@/config/firebase';
import {
  ActiveSession,
  Chat,
  ChatParticipantDetails,
  ChatType,
  ConnectedAccount,
  NotificationPreferences,
  PollData,
  PollOption,
  ProfileUpdatePayload,
  UserProfile,
  UserSearchResult
} from '@/types';
import { initializeApp } from 'firebase/app';
import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  Firestore,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { createNotification } from './social';

let firestoreInstance: Firestore | null = null;

export function getFirestoreDb(): Firestore | null {
  if (!isFirebaseConfigured()) return null;
  if (firestoreInstance) return firestoreInstance;

  const app = initializeApp(firebaseConfig);
  firestoreInstance = getFirestore(app);
  return firestoreInstance;
}

/** Collection references */
export const COLLECTIONS = {
  users: 'users',
  favorites: 'favorites',
  progress: 'progress',
  content: 'content',
  chats: 'chats',
} as const;

/** Default notification preferences */
export const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  pushEnabled: true,
  emailDigests: false,
  smsAlerts: false,
  marketingUpdates: false,
  transactionalAlerts: true,
  securityAlerts: true,
  contentUpdates: true,
  communityNotifications: false,
};

/** Default user profile values */
export function createDefaultProfile(email: string, displayName?: string): UserProfile {
  return {
    displayName: displayName || '',
    username: '',
    firstName: '',
    lastName: '',
    bio: '',
    photoURL: undefined,
    verificationStatus: 'unverified',
    email: email,
    emailVerified: false,
    phone: undefined,
    phoneVerified: false,
    theme: 'system',
    language: 'en',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    dateFormat: 'DD/MM/YYYY',
    currency: 'USD',
    metricUnits: true,
    visibility: 'public',
    allowProfileDiscovery: true,
    showActivityStatus: true,
    notifications: { ...DEFAULT_NOTIFICATIONS },
    connectedAccounts: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

/** User favorites document */
export interface UserFavoritesDoc {
  userId: string;
  itemIds: string[];
  updatedAt: ReturnType<typeof serverTimestamp>;
}

/** User progress document */
export interface UserProgressDoc {
  userId: string;
  triviaScore: number;
  triviaAttempts: number;
  itemsViewed: string[];
  lastActive: ReturnType<typeof serverTimestamp>;
  updatedAt: ReturnType<typeof serverTimestamp>;
}

/**
 * Save or update user profile in Firestore (legacy compat)
 * Accepts partial data to avoid passing undefined values to Firestore
 */
export async function saveUserProfile(
  uid: string,
  data: Partial<{ displayName: string; email: string; photoURL: string }>,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  // Filter out undefined values — Firestore rejects them
  const cleanData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      cleanData[key] = value;
    }
  }

  const userRef = doc(db, COLLECTIONS.users, uid);
  await setDoc(
    userRef,
    {
      ...cleanData,
      updatedAt: Date.now(),
    },
    { merge: true },
  );
}

/**
 * Remove undefined values from an object (Firestore rejects undefined)
 */
function removeUndefinedValues(obj: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      // Also clean nested objects
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        clean[key] = removeUndefinedValues(value as Record<string, unknown>);
      } else {
        clean[key] = value;
      }
    }
  }
  return clean;
}

/**
 * Save full user profile to Firestore
 */
export async function saveFullUserProfile(uid: string, profile: UserProfile): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const userRef = doc(db, COLLECTIONS.users, uid);
  const cleanProfile = removeUndefinedValues(profile as unknown as Record<string, unknown>);
  await setDoc(userRef, {
    ...cleanProfile,
    updatedAt: Date.now(),
  }, { merge: true });
}

/**
 * Get user profile from Firestore (legacy compat)
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const db = getFirestoreDb();
  if (!db) return null;

  const userRef = doc(db, COLLECTIONS.users, uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return null;

  const data = snap.data();
  // Merge with defaults for any missing fields
  return {
    ...createDefaultProfile(data.email || '', data.displayName),
    ...data,
  } as UserProfile;
}

/**
 * Update user profile (legacy compat)
 */
export async function updateUserProfile(
  uid: string,
  data: Partial<{ displayName: string; photoURL: string }>,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const userRef = doc(db, COLLECTIONS.users, uid);
  await updateDoc(userRef, {
    ...data,
    updatedAt: Date.now(),
  });
}

/**
 * Update user profile with extended fields
 */
export async function updateFullUserProfile(
  uid: string,
  data: ProfileUpdatePayload,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const userRef = doc(db, COLLECTIONS.users, uid);
  const cleanData = removeUndefinedValues(data as unknown as Record<string, unknown>);
  await updateDoc(userRef, {
    ...cleanData,
    updatedAt: Date.now(),
  });
}

/**
 * Update notification preferences
 */
export async function updateNotificationPreferences(
  uid: string,
  notifications: Partial<NotificationPreferences>,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const userRef = doc(db, COLLECTIONS.users, uid);
  const snap = await getDoc(userRef);
  const current = snap.exists() ? snap.data() : {};
  const currentNotifications = current.notifications || DEFAULT_NOTIFICATIONS;

  await updateDoc(userRef, {
    notifications: { ...currentNotifications, ...notifications },
    updatedAt: Date.now(),
  });
}

/**
 * Add connected account
 */
export async function addConnectedAccount(
  uid: string,
  account: ConnectedAccount,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const userRef = doc(db, COLLECTIONS.users, uid);
  const snap = await getDoc(userRef);
  const current = snap.exists() ? snap.data() : {};
  const accounts: ConnectedAccount[] = current.connectedAccounts || [];

  // Replace any existing account from same provider
  const filtered = accounts.filter((a) => a.provider !== account.provider);

  await updateDoc(userRef, {
    connectedAccounts: [...filtered, account],
    updatedAt: Date.now(),
  });
}

/**
 * Remove connected account
 */
export async function removeConnectedAccount(
  uid: string,
  provider: string,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const userRef = doc(db, COLLECTIONS.users, uid);
  const snap = await getDoc(userRef);
  const current = snap.exists() ? snap.data() : {};
  const accounts: ConnectedAccount[] = current.connectedAccounts || [];

  await updateDoc(userRef, {
    connectedAccounts: accounts.filter((a) => a.provider !== provider),
    updatedAt: Date.now(),
  });
}

/**
 * Save active session
 */
export async function saveActiveSession(
  uid: string,
  session: ActiveSession,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const sessionRef = doc(db, `users/${uid}/sessions/${session.id}`);
  await setDoc(sessionRef, session, { merge: true });
}

/**
 * Get active sessions
 */
export async function getActiveSessions(uid: string): Promise<ActiveSession[]> {
  const db = getFirestoreDb();
  if (!db) return [];

  const sessionsRef = collection(db, `users/${uid}/sessions`);
  const snap = await getDocs(sessionsRef);
  return snap.docs.map((d) => d.data() as ActiveSession);
}

/**
 * Remove session
 */
export async function removeSession(uid: string, sessionId: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  await deleteDoc(doc(db, `users/${uid}/sessions/${sessionId}`));
}

/**
 * Remove all sessions except current
 */
export async function removeAllOtherSessions(
  uid: string,
  currentSessionId: string,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const sessionsRef = collection(db, `users/${uid}/sessions`);
  const snap = await getDocs(sessionsRef);

  for (const d of snap.docs) {
    if (d.id !== currentSessionId) {
      await deleteDoc(d.ref);
    }
  }
}

/**
 * Toggle favorite item for a user
 */
export async function toggleFavoriteItem(uid: string, itemId: string): Promise<string[]> {
  const db = getFirestoreDb();
  if (!db) return [];

  const favRef = doc(db, COLLECTIONS.favorites, uid);
  const snap = await getDoc(favRef);

  if (snap.exists()) {
    const data = snap.data();
    const itemIds: string[] = data.itemIds || [];
    const isFav = itemIds.includes(itemId);

    await updateDoc(favRef, {
      itemIds: isFav ? arrayRemove(itemId) : arrayUnion(itemId),
      updatedAt: serverTimestamp(),
    });

    return isFav ? itemIds.filter((id: string) => id !== itemId) : [...itemIds, itemId];
  } else {
    await setDoc(favRef, {
      userId: uid,
      itemIds: [itemId],
      updatedAt: serverTimestamp(),
    });
    return [itemId];
  }
}

/**
 * Get user favorites
 */
export async function getUserFavorites(uid: string): Promise<string[]> {
  const db = getFirestoreDb();
  if (!db) return [];

  const favRef = doc(db, COLLECTIONS.favorites, uid);
  const snap = await getDoc(favRef);

  if (snap.exists()) {
    const data = snap.data();
    return data.itemIds || [];
  }
  return [];
}

/**
 * Set all favorites for a user (bulk sync)
 */
export async function setUserFavorites(uid: string, itemIds: string[]): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const favRef = doc(db, COLLECTIONS.favorites, uid);
  await setDoc(
    favRef,
    {
      userId: uid,
      itemIds,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

/**
 * Record trivia attempt
 */
export async function recordTriviaAttempt(
  uid: string,
  correct: boolean,
): Promise<UserProgressDoc | null> {
  const db = getFirestoreDb();
  if (!db) return null;

  const progressRef = doc(db, COLLECTIONS.progress, uid);
  const snap = await getDoc(progressRef);

  const increment = correct ? 1 : 0;

  if (snap.exists()) {
    const data = snap.data();
    await updateDoc(progressRef, {
      triviaScore: (data.triviaScore || 0) + increment,
      triviaAttempts: (data.triviaAttempts || 0) + 1,
      lastActive: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ...data,
      triviaScore: (data.triviaScore || 0) + increment,
      triviaAttempts: (data.triviaAttempts || 0) + 1,
    } as UserProgressDoc;
  } else {
    const newProgress: Partial<UserProgressDoc> = {
      userId: uid,
      triviaScore: increment,
      triviaAttempts: 1,
      itemsViewed: [],
      lastActive: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(progressRef, newProgress);
    return newProgress as UserProgressDoc;
  }
}

/**
 * Record item view
 */
export async function recordItemView(uid: string, itemId: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const progressRef = doc(db, COLLECTIONS.progress, uid);
  const snap = await getDoc(progressRef);

  if (snap.exists()) {
    await updateDoc(progressRef, {
      itemsViewed: arrayUnion(itemId),
      lastActive: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(progressRef, {
      userId: uid,
      triviaScore: 0,
      triviaAttempts: 0,
      itemsViewed: [itemId],
      lastActive: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

/**
 * Get user progress
 */
export async function getUserProgress(uid: string): Promise<UserProgressDoc | null> {
  const db = getFirestoreDb();
  if (!db) return null;

  const progressRef = doc(db, COLLECTIONS.progress, uid);
  const snap = await getDoc(progressRef);
  return snap.exists() ? (snap.data() as UserProgressDoc) : null;
}

/**
 * Sync local content items to Firestore (admin/seed operation)
 */
export async function seedContentToFirestore(items: DocumentData[]): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const contentRef = collection(db, COLLECTIONS.content);

  for (const item of items) {
    const itemRef = doc(contentRef, item.id);
    await setDoc(itemRef, item, { merge: true });
  }
}

/**
 * Get all content from Firestore
 */
export async function getContentFromFirestore(): Promise<DocumentData[]> {
  const db = getFirestoreDb();
  if (!db) return [];

  const contentRef = collection(db, COLLECTIONS.content);
  const snap = await getDocs(contentRef);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Get content items by type from Firestore
 */
export async function getContentByType(type: string): Promise<DocumentData[]> {
  const db = getFirestoreDb();
  if (!db) return [];

  const contentRef = collection(db, COLLECTIONS.content);
  const q = query(contentRef, where('type', '==', type));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ─── Chat & Messaging Functions ──────────────────────────────────

/**
 * Search for users by display name or email
 */
export async function searchUsers(searchTerm: string): Promise<UserSearchResult[]> {
  const db = getFirestoreDb();
  if (!db) return [];

  const term = searchTerm.toLowerCase().trim();
  if (!term) return [];

  const usersRef = collection(db, COLLECTIONS.users);

  // Search by display name
  const nameQuery = query(usersRef, where('displayName', '>=', term), where('displayName', '<=', term + '\uf8ff'));
  const nameSnap = await getDocs(nameQuery);

  // Search by email
  const emailQuery = query(usersRef, where('email', '>=', term), where('email', '<=', term + '\uf8ff'));
  const emailSnap = await getDocs(emailQuery);

  // Merge results and deduplicate
  const results: Map<string, UserSearchResult> = new Map();

  nameSnap.docs.forEach((d) => {
    const data = d.data();
    results.set(d.id, {
      uid: d.id,
      displayName: data.displayName || '',
      email: data.email || '',
      photoURL: data.photoURL,
    });
  });

  emailSnap.docs.forEach((d) => {
    const data = d.data();
    results.set(d.id, {
      uid: d.id,
      displayName: data.displayName || '',
      email: data.email || '',
      photoURL: data.photoURL,
    });
  });

  return Array.from(results.values());
}

/**
 * Get or create a direct chat between two users
 */
export async function getOrCreateDirectChat(
  currentUid: string,
  otherUid: string,
  otherDetails: ChatParticipantDetails,
  currentDetails: ChatParticipantDetails,
): Promise<string> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore not configured');

  // Check if a direct chat already exists between these two users
  const chatsRef = collection(db, COLLECTIONS.chats);
  const q = query(
    chatsRef,
    where('type', '==', 'direct' as ChatType),
    where('participants', 'array-contains', currentUid),
  );
  const snap = await getDocs(q);

  for (const docSnap of snap.docs) {
    const data = docSnap.data();
    if (data.participants?.includes(otherUid)) {
      return docSnap.id;
    }
  }

  // Create new direct chat
  const chatRef = doc(chatsRef);
  const now = Date.now();
  const chatName = [currentDetails.displayName, otherDetails.displayName]
    .filter(Boolean)
    .join(' & ') || 'Chat';

  // Clean participant details to remove undefined values (Firestore rejects undefined)
  const cleanCurrentDetails = removeUndefinedValues(currentDetails as unknown as Record<string, unknown>);
  const cleanOtherDetails = removeUndefinedValues(otherDetails as unknown as Record<string, unknown>);

  await setDoc(chatRef, {
    type: 'direct' as ChatType,
    name: chatName,
    participants: [currentUid, otherUid],
    participantDetails: [cleanCurrentDetails, cleanOtherDetails],
    unreadCount: {
      [currentUid]: 0,
      [otherUid]: 0,
    },
    createdAt: now,
    updatedAt: now,
  });

  return chatRef.id;
}

/**
 * Create a group chat
 */
export async function createGroupChat(
  creatorUid: string,
  name: string,
  participantUids: string[],
  participantDetails: ChatParticipantDetails[],
): Promise<string> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore not configured');

  const chatRef = doc(collection(db, COLLECTIONS.chats));
  const now = Date.now();

  // Ensure creator is in participants
  const participants = participantUids.includes(creatorUid)
    ? participantUids
    : [creatorUid, ...participantUids];

  // Clean participant details to remove undefined values
  const cleanDetails = participantDetails.map((d) =>
    removeUndefinedValues(d as unknown as Record<string, unknown>),
  );

  // Initialize unread count for all participants
  const unreadCount: Record<string, number> = {};
  participants.forEach((uid) => {
    unreadCount[uid] = 0;
  });

  await setDoc(chatRef, {
    type: 'group' as ChatType,
    name,
    participants,
    participantDetails: cleanDetails,
    unreadCount,
    createdAt: now,
    updatedAt: now,
  });

  return chatRef.id;
}

/**
 * Get a single chat by ID
 */
export async function getChat(chatId: string): Promise<Chat | null> {
  const db = getFirestoreDb();
  if (!db) return null;

  const chatRef = doc(db, COLLECTIONS.chats, chatId);
  const snap = await getDoc(chatRef);
  if (!snap.exists()) return null;

  return { id: snap.id, ...snap.data() } as Chat;
}

/**
 * Send a message in a chat
 */
export async function sendMessage(
  chatId: string,
  senderUid: string,
  text: string,
  replyTo?: { messageId: string; senderUid: string; text: string },
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore not configured');

  const messageRef = doc(collection(db, `${COLLECTIONS.chats}/${chatId}/messages`));
  const now = Date.now();

  const messageData: Record<string, any> = {
    senderUid,
    text: text.trim(),
    timestamp: now,
    readBy: [senderUid],
    type: 'text',
  };
  if (replyTo) {
    messageData.replyTo = replyTo;
  }

  await setDoc(messageRef, messageData);

  // Update chat's lastMessage and updatedAt
  const chatRef = doc(db, COLLECTIONS.chats, chatId);
  const updateData: Record<string, any> = {
    lastMessage: {
      text: text.trim(),
      senderUid,
      timestamp: now,
    },
    updatedAt: now,
  };

  // Increment unreadCount for other participants
  const chatSnap = await getDoc(chatRef);
  if (chatSnap.exists()) {
    const chatData = chatSnap.data();
    const otherParticipants = (chatData.participants || []).filter((p: string) => p !== senderUid);
    for (const targetUid of otherParticipants) {
      updateData[`unreadCount.${targetUid}`] = increment(1);
    }

    await updateDoc(chatRef, updateData);

    // Send notification to other participants
    const senderDetails = (chatData.participantDetails || []).find((p: ChatParticipantDetails) => p.uid === senderUid);
    const senderName = senderDetails?.displayName || 'Someone';
    for (const targetUid of otherParticipants) {
      await createNotification(targetUid, {
        type: 'message' as any,
        fromUid: senderUid,
        fromName: senderName,
        fromPhoto: senderDetails?.photoURL,
        postId: chatId,
        commentText: text.trim(),
      }).catch(() => {});
    }
  } else {
    await updateDoc(chatRef, updateData);
  }
}

/**
 * Upload a chat image to Firebase Storage
 */
export async function uploadChatImage(
  chatId: string,
  uri: string,
  onProgress?: (progress: number) => void,
): Promise<string> {
  const { getFirebaseStorage } = await import('./firebase');
  const storage = getFirebaseStorage();
  if (!storage) throw new Error('Firebase Storage not initialized');

  const filename = `chats/${chatId}/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.jpg`;
  const storageRef = ref(storage, filename);

  // Fetch the image blob from local URI
  const response = await fetch(uri);
  const blob = await response.blob();

  const uploadTask = uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  const snapshot = await uploadTask;
  const downloadURL = await getDownloadURL(snapshot.ref);

  return downloadURL;
}

/**
 * Send a message with an image attachment
 */
export async function sendMessageWithImage(
  chatId: string,
  senderUid: string,
  text: string,
  imageUri: string,
  onProgress?: (progress: number) => void,
  replyTo?: { messageId: string; senderUid: string; text: string },
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore not configured');

  // Upload image first (or use data URI directly)
  let imageUrl: string;
  if (imageUri.startsWith('data:')) {
    imageUrl = imageUri;
  } else {
    onProgress?.(10);
    imageUrl = await uploadChatImage(chatId, imageUri, (p) => {
      onProgress?.(10 + p * 0.8);
    });
    onProgress?.(90);
  }

  const messageRef = doc(collection(db, `${COLLECTIONS.chats}/${chatId}/messages`));
  const now = Date.now();

  const messageData: Record<string, any> = {
    senderUid,
    text: text.trim(),
    timestamp: now,
    readBy: [senderUid],
    type: 'image',
    imageUrl,
  };
  if (replyTo) {
    messageData.replyTo = replyTo;
  }

  await setDoc(messageRef, messageData);

  // Update chat's lastMessage
  const chatRef = doc(db, COLLECTIONS.chats, chatId);
  const lastMessageText = text.trim() || '📷 Photo';
  const updateData: Record<string, any> = {
    lastMessage: {
      text: lastMessageText,
      senderUid,
      timestamp: now,
    },
    updatedAt: now,
  };

  // Increment unreadCount for other participants
  const chatSnap = await getDoc(chatRef);
  if (chatSnap.exists()) {
    const chatData = chatSnap.data();
    const otherParticipants = (chatData.participants || []).filter((p: string) => p !== senderUid);
    for (const targetUid of otherParticipants) {
      updateData[`unreadCount.${targetUid}`] = increment(1);
    }

    await updateDoc(chatRef, updateData);

    // Send notification to other participants
    const senderDetails = (chatData.participantDetails || []).find((p: ChatParticipantDetails) => p.uid === senderUid);
    const senderName = senderDetails?.displayName || 'Someone';
    for (const targetUid of otherParticipants) {
      await createNotification(targetUid, {
        type: 'message' as any,
        fromUid: senderUid,
        fromName: senderName,
        fromPhoto: senderDetails?.photoURL,
        postId: chatId,
        commentText: lastMessageText,
      }).catch(() => {});
    }
  } else {
    await updateDoc(chatRef, updateData);
  }

  onProgress?.(100);
}

/**
 * Send a poll message in a group chat
 */
export async function sendPoll(
  chatId: string,
  senderUid: string,
  question: string,
  options: string[],
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore not configured');

  const pollOptions: PollOption[] = options.map((opt) => ({
    text: opt.trim(),
    votes: [],
  }));

  const pollData: PollData = {
    question: question.trim(),
    options: pollOptions,
    createdBy: senderUid,
    createdAt: Date.now(),
    isClosed: false,
    totalVotes: 0,
  };

  const messageRef = doc(collection(db, `${COLLECTIONS.chats}/${chatId}/messages`));
  const now = Date.now();

  await setDoc(messageRef, {
    senderUid,
    text: '',
    timestamp: now,
    readBy: [senderUid],
    type: 'poll',
    poll: pollData,
  });

  // Update chat's lastMessage
  const chatRef = doc(db, COLLECTIONS.chats, chatId);
  await updateDoc(chatRef, {
    lastMessage: {
      text: `📊 Poll: ${question.trim()}`,
      senderUid,
      timestamp: now,
    },
    updatedAt: now,
  });
}

/**
 * Vote on a poll
 */
export async function voteOnPoll(
  chatId: string,
  messageId: string,
  voterUid: string,
  optionIndex: number,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore not configured');

  const messageRef = doc(db, `${COLLECTIONS.chats}/${chatId}/messages/${messageId}`);
  const snap = await getDoc(messageRef);

  if (!snap.exists()) return;

  const data = snap.data();
  const poll: PollData = data.poll;

  if (!poll || poll.isClosed) return;

  // Check if user already voted
  const hasVoted = poll.options.some((opt) => opt.votes.includes(voterUid));
  if (hasVoted) return;

  // Add vote
  const updatedOptions = poll.options.map((opt, idx) => ({
    ...opt,
    votes: idx === optionIndex ? [...opt.votes, voterUid] : opt.votes,
  }));

  const totalVotes = updatedOptions.reduce((sum, opt) => sum + opt.votes.length, 0);

  await updateDoc(messageRef, {
    poll: {
      ...poll,
      options: updatedOptions,
      totalVotes,
    },
  });
}

/**
 * Mark messages as read by current user
 */
export async function markMessagesAsRead(chatId: string, readerUid: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const messagesRef = collection(db, `${COLLECTIONS.chats}/${chatId}/messages`);
  const q = query(messagesRef, where('readBy', 'not-in', [[readerUid]]));
  const snap = await getDocs(q);

  for (const docSnap of snap.docs) {
    await updateDoc(docSnap.ref, {
      readBy: arrayUnion(readerUid),
    });
  }
}

/**
 * Get user's unread message count across all chats
 */
export async function getTotalUnreadCount(uid: string): Promise<number> {
  const db = getFirestoreDb();
  if (!db) return 0;

  const chatsRef = collection(db, COLLECTIONS.chats);
  const q = query(chatsRef, where('participants', 'array-contains', uid));
  const snap = await getDocs(q);

  let total = 0;
  for (const docSnap of snap.docs) {
    const data = docSnap.data();
    const unreadCount = data.unreadCount?.[uid] || 0;
    total += unreadCount;
  }

  return total;
}

/**
 * Delete a single message from a chat (sender only)
 */
export async function deleteMessage(chatId: string, messageId: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore not configured');

  const msgRef = doc(db, `${COLLECTIONS.chats}/${chatId}/messages/${messageId}`);
  await deleteDoc(msgRef);
}

/**
 * Soft-delete a conversation for the current user (marks deletedFor)
 */
export async function deleteChat(chatId: string, uid: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore not configured');

  const chatRef = doc(db, COLLECTIONS.chats, chatId);
  await updateDoc(chatRef, {
    deletedFor: arrayUnion(uid),
  });
}

/**
 * Toggle a reaction emoji on a message
 */
export async function toggleReaction(
  chatId: string,
  messageId: string,
  uid: string,
  emoji: string,
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) throw new Error('Firestore not configured');

  const msgRef = doc(db, `${COLLECTIONS.chats}/${chatId}/messages/${messageId}`);

  const msgSnap = await getDoc(msgRef);
  if (!msgSnap.exists()) return;

  const currentReactions = (msgSnap.data().reactions || {}) as Record<string, string[]>;
  const reactors = currentReactions[emoji] || [];

  if (reactors.includes(uid)) {
    if (reactors.length === 1) {
      const { [emoji]: _, ...remaining } = currentReactions;
      await updateDoc(msgRef, { reactions: remaining });
    } else {
      await updateDoc(msgRef, {
        [`reactions.${emoji}`]: arrayRemove(uid),
      });
    }
  } else {
    await updateDoc(msgRef, {
      [`reactions.${emoji}`]: arrayUnion(uid),
    });
  }
}
