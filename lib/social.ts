import type {
  Collection,
  CollectionCreatePayload,
  Comment,
  CommentCreatePayload,
  FeedQuery,
  GearItem,
  GearProfile,
  Group,
  GroupCreatePayload,
  Post,
  PostCreatePayload,
  UploadProgress,
} from '@/types/social';
import { getApps } from 'firebase/app';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  QueryConstraint,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where
} from 'firebase/firestore';
import { prepareImagesForFirestore } from './imageUtils';

// ─── Helpers ──────────────────────────────────────────────────────

function getDb() {
  const apps = getApps();
  if (apps.length === 0) throw new Error('Firebase not initialized');
  return getFirestore();
}

function mapDocToPost(docSnap: { id: string; data: () => DocumentData }): Post {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    authorUid: data.authorUid || '',
    authorName: data.authorName || 'Unknown',
    authorPhoto: data.authorPhoto,
    images: data.images || [],
    caption: data.caption || '',
    tags: data.tags || [],
    category: data.category || 'other',
    gear: data.gear,
    location: data.location,
    locationName: data.locationName,
    linkedItemId: data.linkedItemId,
    visibility: data.visibility || 'public',
    excludedUids: data.excludedUids || [],
    includedUids: data.includedUids || [],
    likesCount: data.likesCount || 0,
    likedBy: data.likedBy || [],
    savesCount: data.savesCount || 0,
    savedBy: data.savedBy || [],
    commentsCount: data.commentsCount || 0,
    createdAt: data.createdAt || Timestamp.now(),
    updatedAt: data.updatedAt || Timestamp.now(),
  };
}

function mapDocToComment(docSnap: { id: string; data: () => DocumentData }): Comment {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    postId: data.postId || '',
    authorUid: data.authorUid || '',
    authorName: data.authorName || 'Unknown',
    authorPhoto: data.authorPhoto,
    text: data.text || '',
    parentId: data.parentId,
    likesCount: data.likesCount || 0,
    likedBy: data.likedBy || [],
    createdAt: data.createdAt || Timestamp.now(),
    updatedAt: data.updatedAt || Timestamp.now(),
  };
}

function mapDocToGroup(docSnap: { id: string; data: () => DocumentData }): Group {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    type: data.type || 'spotter',
    name: data.name || '',
    description: data.description || '',
    coverPhoto: data.coverPhoto,
    members: data.members || [],
    admins: data.admins || [],
    memberCount: data.memberCount || 0,
    region: data.region,
    niche: data.niche,
    location: data.location,
    locationName: data.locationName,
    eventTime: data.eventTime,
    pinnedMessage: data.pinnedMessage,
    createdAt: data.createdAt || Timestamp.now(),
    updatedAt: data.updatedAt || Timestamp.now(),
    lastMessage: data.lastMessage,
  };
}

// ─── Image Upload (Base64 to Firestore) ───────────────────────────

/**
 * Convert local image URIs to base64 strings for storage in Firestore.
 * This replaces Firebase Storage upload for Spark plan compatibility.
 * Images should already be compressed via expo-image-picker's quality option (0.3-0.5 recommended).
 */
export async function uploadPostImages(
  uris: string[],
  postId: string,
  onProgress?: (progress: UploadProgress) => void,
): Promise<string[]> {
  onProgress?.({ postId, status: 'uploading', progress: 0 });

  const base64Images = await prepareImagesForFirestore(uris, (progress) => {
    onProgress?.({ postId, status: 'uploading', progress });
  });

  onProgress?.({ postId, status: 'complete', progress: 100 });
  return base64Images;
}

// ─── Posts ────────────────────────────────────────────────────────

export async function createPost(payload: PostCreatePayload): Promise<Post> {
  const db = getDb();
  const postsRef = collection(db, 'posts');

  const now = Timestamp.now();
  const docRef = await addDoc(postsRef, {
    ...payload,
    likesCount: 0,
    likedBy: [],
    savesCount: 0,
    savedBy: [],
    commentsCount: 0,
    createdAt: now,
    updatedAt: now,
  });

  return {
    id: docRef.id,
    ...payload,
    likesCount: 0,
    likedBy: [],
    savesCount: 0,
    savedBy: [],
    commentsCount: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updatePost(postId: string, updates: Partial<PostCreatePayload>): Promise<void> {
  const db = getDb();
  const postRef = doc(db, 'posts', postId);
  await updateDoc(postRef, {
    ...updates,
    updatedAt: Timestamp.now(),
  });
}

export async function deletePost(postId: string): Promise<void> {
  const db = getDb();
  const postRef = doc(db, 'posts', postId);
  await deleteDoc(postRef);
}

export async function getPost(postId: string): Promise<Post | null> {
  const db = getDb();
  const postRef = doc(db, 'posts', postId);
  const snap = await getDoc(postRef);
  if (!snap.exists()) return null;
  return mapDocToPost(snap);
}

export async function toggleLikePost(postId: string, userUid: string, userName?: string, userPhoto?: string): Promise<void> {
  const db = getDb();
  const postRef = doc(db, 'posts', postId);
  const snap = await getDoc(postRef);

  if (!snap.exists()) return;

  const data = snap.data();
  const likedBy: string[] = data.likedBy || [];
  const hasLiked = likedBy.includes(userUid);
  const authorUid = data.authorUid;

  if (hasLiked) {
    await updateDoc(postRef, {
      likedBy: arrayRemove(userUid),
      likesCount: increment(-1),
    });
  } else {
    await updateDoc(postRef, {
      likedBy: arrayUnion(userUid),
      likesCount: increment(1),
    });

    // Create notification for post author (don't notify yourself)
    if (authorUid && authorUid !== userUid && userName) {
      const images: string[] = data.images || [];
      try {
        await createNotification(authorUid, {
          type: 'like',
          fromUid: userUid,
          fromName: userName,
          fromPhoto: userPhoto,
          postId,
          postImage: images[0],
        });
      } catch (err) {
        console.error('Failed to create like notification:', err);
      }
    }
  }
}

export function subscribeToSavedPosts(
  userUid: string,
  callback: (posts: Post[]) => void,
): () => void {
  const db = getDb();
  const postsRef = collection(db, 'posts');
  const q = query(
    postsRef,
    where('savedBy', 'array-contains', userUid),
    orderBy('createdAt', 'desc'),
    limit(50),
  );
  return onSnapshot(q, (snapshot) => {
    const posts = snapshot.docs.map(mapDocToPost);
    callback(posts);
  });
}

export async function toggleSavePost(postId: string, userUid: string): Promise<void> {
  const db = getDb();
  const postRef = doc(db, 'posts', postId);
  const snap = await getDoc(postRef);

  if (!snap.exists()) return;

  const data = snap.data();
  const savedBy: string[] = data.savedBy || [];
  const hasSaved = savedBy.includes(userUid);

  if (hasSaved) {
    await updateDoc(postRef, {
      savedBy: arrayRemove(userUid),
      savesCount: increment(-1),
    });
  } else {
    await updateDoc(postRef, {
      savedBy: arrayUnion(userUid),
      savesCount: increment(1),
    });
  }
}

export function subscribeToPost(
  postId: string,
  callback: (post: Post | null) => void,
): () => void {
  const db = getDb();
  const postRef = doc(db, 'posts', postId);
  return onSnapshot(postRef, (snap) => {
    if (!snap.exists()) {
      callback(null);
      return;
    }
    callback(mapDocToPost(snap));
  });
}

export async function getPostsByIds(postIds: string[]): Promise<Post[]> {
  const db = getDb();
  const postsRef = collection(db, 'posts');
  const results: Post[] = [];
  const chunkSize = 30;

  for (let i = 0; i < postIds.length; i += chunkSize) {
    const chunk = postIds.slice(i, i + chunkSize);
    const q = query(postsRef, where('__name__', 'in', chunk));
    const snap = await getDocs(q);
    for (const docSnap of snap.docs) {
      results.push(mapDocToPost(docSnap));
    }
  }

  // Preserve the order from postIds
  const postMap = new Map(results.map((p) => [p.id, p]));
  return postIds.map((id) => postMap.get(id)).filter(Boolean) as Post[];
}

// ─── Feed Queries ─────────────────────────────────────────────────

export function subscribeToFeed(
  feedQuery: FeedQuery,
  callback: (posts: Post[]) => void,
  onError?: (error: Error) => void,
  excludeUids?: string[],
): () => void {
  const db = getDb();
  const postsRef = collection(db, 'posts');
  const constraints: QueryConstraint[] = [];

  // Apply filters
  if (feedQuery.category) {
    constraints.push(where('category', '==', feedQuery.category));
  }
  if (feedQuery.gear) {
    constraints.push(where('gear', '==', feedQuery.gear));
  }
  if (feedQuery.tag) {
    constraints.push(where('tags', 'array-contains', feedQuery.tag));
  }
  if (feedQuery.authorUid) {
    constraints.push(where('authorUid', '==', feedQuery.authorUid));
  } else {
    // Global feed: only show public posts
    constraints.push(where('visibility', '==', 'public'));
  }

  // Sort
  if (feedQuery.sortBy === 'popular') {
    constraints.push(orderBy('likesCount', 'desc'));
  } else {
    constraints.push(orderBy('createdAt', 'desc'));
  }

  // Pagination
  if (feedQuery.startAfter) {
    constraints.push(startAfter(feedQuery.startAfter));
  }
  constraints.push(limit(feedQuery.limit || 20));

  const q = query(postsRef, ...constraints);

  return onSnapshot(
    q,
    (snapshot) => {
      let posts = snapshot.docs.map(mapDocToPost);
      if (excludeUids && excludeUids.length > 0) {
        posts = posts.filter((p) => !excludeUids.includes(p.authorUid));
      }
      callback(posts);
    },
    (error) => {
      onError?.(error);
    },
  );
}

export async function fetchFeedPage(
  feedQuery: FeedQuery,
): Promise<{ posts: Post[]; lastDoc: any }> {
  const db = getDb();
  const postsRef = collection(db, 'posts');
  const constraints: QueryConstraint[] = [];

  if (feedQuery.category) {
    constraints.push(where('category', '==', feedQuery.category));
  }
  if (feedQuery.gear) {
    constraints.push(where('gear', '==', feedQuery.gear));
  }
  if (feedQuery.tag) {
    constraints.push(where('tags', 'array-contains', feedQuery.tag));
  }
  if (feedQuery.authorUid) {
    constraints.push(where('authorUid', '==', feedQuery.authorUid));
  }

  if (feedQuery.sortBy === 'popular') {
    constraints.push(orderBy('likesCount', 'desc'));
  } else {
    constraints.push(orderBy('createdAt', 'desc'));
  }

  if (feedQuery.startAfter) {
    constraints.push(startAfter(feedQuery.startAfter));
  }
  constraints.push(limit(feedQuery.limit || 20));

  const q = query(postsRef, ...constraints);
  const snapshot = await getDocs(q);

  const posts = snapshot.docs.map(mapDocToPost);
  const lastDoc = snapshot.docs[snapshot.docs.length - 1];

  return { posts, lastDoc };
}

// ─── Comments ─────────────────────────────────────────────────────

export async function createComment(payload: CommentCreatePayload, postAuthorUid?: string, postImages?: string[]): Promise<Comment> {
  const db = getDb();
  const commentsRef = collection(db, `posts/${payload.postId}/comments`);

  const now = Timestamp.now();
  const docRef = await addDoc(commentsRef, {
    ...payload,
    // Always include parentId (null for top-level comments) so the query can find them
    parentId: payload.parentId || null,
    likesCount: 0,
    likedBy: [],
    createdAt: now,
    updatedAt: now,
  });

  // Increment comments count on post
  const postRef = doc(db, 'posts', payload.postId);
  await updateDoc(postRef, {
    commentsCount: increment(1),
    updatedAt: now,
  });

  // Create notification for post author (don't notify yourself)
  if (postAuthorUid && postAuthorUid !== payload.authorUid) {
    await createNotification(postAuthorUid, {
      type: 'comment',
      fromUid: payload.authorUid,
      fromName: payload.authorName,
      fromPhoto: payload.authorPhoto,
      postId: payload.postId,
      postImage: postImages?.[0],
      commentText: payload.text,
    });
  }

  return {
    id: docRef.id,
    ...payload,
    likesCount: 0,
    likedBy: [],
    createdAt: now,
    updatedAt: now,
  };
}

export async function deleteComment(postId: string, commentId: string): Promise<void> {
  const db = getDb();
  const commentRef = doc(db, `posts/${postId}/comments`, commentId);
  const snap = await getDoc(commentRef);
  if (!snap.exists()) return;
  await deleteDoc(commentRef);

  // Cascade delete replies
  const repliesRef = collection(db, `posts/${postId}/comments`);
  const repliesQ = query(repliesRef, where('parentId', '==', commentId));
  const repliesSnap = await getDocs(repliesQ);
  let deletedCount = 1;
  for (const reply of repliesSnap.docs) {
    await deleteDoc(reply.ref);
    deletedCount++;
  }

  // Decrement comments count by total deleted
  const postRef = doc(db, 'posts', postId);
  await updateDoc(postRef, {
    commentsCount: increment(-deletedCount),
  });
}

export async function toggleLikeComment(
  postId: string,
  commentId: string,
  userUid: string,
): Promise<void> {
  const db = getDb();
  const commentRef = doc(db, `posts/${postId}/comments`, commentId);
  const snap = await getDoc(commentRef);

  if (!snap.exists()) return;

  const data = snap.data();
  const likedBy: string[] = data.likedBy || [];
  const hasLiked = likedBy.includes(userUid);

  if (hasLiked) {
    await updateDoc(commentRef, {
      likedBy: arrayRemove(userUid),
      likesCount: increment(-1),
    });
  } else {
    await updateDoc(commentRef, {
      likedBy: arrayUnion(userUid),
      likesCount: increment(1),
    });
  }
}

export function subscribeToComments(
  postId: string,
  callback: (comments: Comment[]) => void,
  parentId?: string,
): () => void {
  const db = getDb();
  const commentsRef = collection(db, `posts/${postId}/comments`);

  let q;
  if (parentId !== undefined) {
    // Get replies to a specific comment
    q = query(
      commentsRef,
      where('parentId', '==', parentId),
      orderBy('createdAt', 'asc'),
    );
  } else {
    // Get top-level comments
    q = query(
      commentsRef,
      where('parentId', '==', null),
      orderBy('createdAt', 'asc'),
    );
  }

  return onSnapshot(q, (snapshot) => {
    const comments = snapshot.docs.map(mapDocToComment);
    callback(comments);
  });
}

// ─── Groups ───────────────────────────────────────────────────────

export async function createGroup(payload: GroupCreatePayload, creatorUid: string): Promise<Group> {
  const db = getDb();
  const groupsRef = collection(db, 'groups');

  const now = Timestamp.now();
  const docRef = await addDoc(groupsRef, {
    ...payload,
    members: [creatorUid],
    admins: [creatorUid],
    memberCount: 1,
    createdAt: now,
    updatedAt: now,
  });

  return {
    id: docRef.id,
    ...payload,
    members: [creatorUid],
    admins: [creatorUid],
    memberCount: 1,
    createdAt: now,
    updatedAt: now,
  };
}

export async function joinGroup(groupId: string, userUid: string): Promise<void> {
  const db = getDb();
  const groupRef = doc(db, 'groups', groupId);
  await updateDoc(groupRef, {
    members: arrayUnion(userUid),
    memberCount: increment(1),
  });
}

export async function leaveGroup(groupId: string, userUid: string): Promise<void> {
  const db = getDb();
  const groupRef = doc(db, 'groups', groupId);
  await updateDoc(groupRef, {
    members: arrayRemove(userUid),
    memberCount: increment(-1),
  });
}

export async function getGroup(groupId: string): Promise<Group | null> {
  const db = getDb();
  const groupRef = doc(db, 'groups', groupId);
  const snap = await getDoc(groupRef);
  if (!snap.exists()) return null;
  return mapDocToGroup(snap);
}

export function subscribeToUserGroups(
  userUid: string,
  callback: (groups: Group[]) => void,
): () => void {
  const db = getDb();
  const groupsRef = collection(db, 'groups');
  const q = query(groupsRef, where('members', 'array-contains', userUid));

  return onSnapshot(q, (snapshot) => {
    const groups = snapshot.docs.map(mapDocToGroup);
    callback(groups);
  });
}

export async function searchGroups(searchTerm: string): Promise<Group[]> {
  const db = getDb();
  const groupsRef = collection(db, 'groups');

  // Simple prefix search on name
  const q = query(
    groupsRef,
    where('name', '>=', searchTerm),
    where('name', '<=', searchTerm + '\uf8ff'),
    limit(20),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapDocToGroup);
}

// ─── User Posts ───────────────────────────────────────────────────

export function subscribeToUserPosts(
  authorUid: string,
  callback: (posts: Post[]) => void,
): () => void {
  const db = getDb();
  const postsRef = collection(db, 'posts');
  const q = query(
    postsRef,
    where('authorUid', '==', authorUid),
    orderBy('createdAt', 'desc'),
  );

  return onSnapshot(q, (snapshot) => {
    const posts = snapshot.docs.map(mapDocToPost);
    callback(posts);
  });
}

export async function getUserPosts(authorUid: string, limitCount: number = 30): Promise<Post[]> {
  const db = getDb();
  const postsRef = collection(db, 'posts');
  const q = query(
    postsRef,
    where('authorUid', '==', authorUid),
    orderBy('createdAt', 'desc'),
    limit(limitCount),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapDocToPost);
}

// ─── Follow System ────────────────────────────────────────────────

export async function followUser(currentUid: string, targetUid: string, currentName?: string, currentPhoto?: string): Promise<void> {
  const db = getDb();
  const userRef = doc(db, 'users', currentUid);
  const targetRef = doc(db, 'users', targetUid);

  await updateDoc(userRef, {
    following: arrayUnion(targetUid),
  });
  await updateDoc(targetRef, {
    followers: arrayUnion(currentUid),
  });

  // Create follow notification
  if (currentName) {
    try {
      await createNotification(targetUid, {
        type: 'follow',
        fromUid: currentUid,
        fromName: currentName,
        fromPhoto: currentPhoto,
      });
    } catch (err) {
      console.error('Failed to create follow notification:', err);
    }
  }
}

export async function unfollowUser(currentUid: string, targetUid: string): Promise<void> {
  const db = getDb();
  const userRef = doc(db, 'users', currentUid);
  const targetRef = doc(db, 'users', targetUid);

  await updateDoc(userRef, {
    following: arrayRemove(targetUid),
  });
  await updateDoc(targetRef, {
    followers: arrayRemove(currentUid),
  });
}

export async function getUserFollowData(uid: string): Promise<{ followers: string[]; following: string[] }> {
  const db = getDb();
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    return { followers: [], following: [] };
  }

  const data = snap.data();
  return {
    followers: data.followers || [],
    following: data.following || [],
  };
}

export function subscribeToFollowData(
  uid: string,
  callback: (data: { followers: string[]; following: string[] }) => void,
): () => void {
  const db = getDb();
  const userRef = doc(db, 'users', uid);

  return onSnapshot(userRef, (snap) => {
    if (!snap.exists()) {
      callback({ followers: [], following: [] });
      return;
    }
    const data = snap.data();
    callback({
      followers: data.followers || [],
      following: data.following || [],
    });
  });
}

// ─── Block System ──────────────────────────────────────────────────

export async function blockUser(currentUid: string, targetUid: string): Promise<void> {
  const db = getDb();
  const userRef = doc(db, 'users', currentUid);

  await updateDoc(userRef, {
    blockedUsers: arrayUnion(targetUid),
  });
}

export async function unblockUser(currentUid: string, targetUid: string): Promise<void> {
  const db = getDb();
  const userRef = doc(db, 'users', currentUid);

  await updateDoc(userRef, {
    blockedUsers: arrayRemove(targetUid),
  });
}

export function subscribeToBlockedUsers(
  uid: string,
  callback: (blocked: string[]) => void,
): () => void {
  const db = getDb();
  const userRef = doc(db, 'users', uid);

  return onSnapshot(userRef, (snap) => {
    if (!snap.exists()) {
      callback([]);
      return;
    }
    const data = snap.data();
    callback(data.blockedUsers || []);
  });
}

// ─── Search ───────────────────────────────────────────────────────

export async function searchUsers(searchTerm: string): Promise<Array<{ uid: string; displayName: string; photoURL?: string; username?: string }>> {
  const db = getDb();
  const usersRef = collection(db, 'users');

  const q = query(
    usersRef,
    where('displayName', '>=', searchTerm),
    where('displayName', '<=', searchTerm + '\uf8ff'),
    limit(20),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    uid: d.id,
    displayName: d.data().displayName || 'Unknown',
    photoURL: d.data().photoURL,
    username: d.data().username,
  }));
}

export async function searchPosts(searchTerm: string): Promise<Post[]> {
  const db = getDb();
  const postsRef = collection(db, 'posts');

  // Search by caption
  const q = query(
    postsRef,
    where('caption', '>=', searchTerm),
    where('caption', '<=', searchTerm + '\uf8ff'),
    orderBy('caption'),
    limit(20),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapDocToPost);
}

// ─── Trending Posts ───────────────────────────────────────────────

export async function getTrendingPosts(limitCount: number = 20): Promise<Post[]> {
  const db = getDb();
  const postsRef = collection(db, 'posts');

  // Get posts sorted by likes (trending = popular recent posts)
  const q = query(
    postsRef,
    orderBy('likesCount', 'desc'),
    limit(limitCount),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapDocToPost);
}

// ─── Notifications ────────────────────────────────────────────────

export type NotificationType = 'like' | 'comment' | 'follow' | 'mention' | 'message';

export interface AppNotification {
  id: string;
  type: NotificationType;
  fromUid: string;
  fromName: string;
  fromPhoto?: string;
  postId?: string;
  postImage?: string;
  commentText?: string;
  targetUid?: string;
  read: boolean;
  createdAt: Timestamp;
}

export async function createNotification(
  targetUid: string,
  notification: Omit<AppNotification, 'id' | 'read' | 'createdAt' | 'targetUid'>,
): Promise<void> {
  const db = getDb();
  const notifRef = collection(db, `users/${targetUid}/notifications`);

  // Strip undefined values — Firestore rejects them
  const cleanData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(notification)) {
    if (value !== undefined) {
      cleanData[key] = value;
    }
  }

  await addDoc(notifRef, {
    ...cleanData,
    targetUid,
    read: false,
    createdAt: Timestamp.now(),
  });
}

export function subscribeToNotifications(
  uid: string,
  callback: (notifications: AppNotification[]) => void,
): () => void {
  const db = getDb();
  const notifRef = collection(db, `users/${uid}/notifications`);
  const q = query(notifRef, orderBy('createdAt', 'desc'), limit(50));

  return onSnapshot(q, (snapshot) => {
    const notifications: AppNotification[] = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as AppNotification[];
    callback(notifications);
  });
}

export async function markNotificationRead(uid: string, notifId: string): Promise<void> {
  const db = getDb();
  const notifRef = doc(db, `users/${uid}/notifications`, notifId);
  await updateDoc(notifRef, { read: true });
}

export async function markAllNotificationsRead(uid: string): Promise<void> {
  const db = getDb();
  const notifRef = collection(db, `users/${uid}/notifications`);
  const q = query(notifRef, where('read', '==', false));

  const snapshot = await getDocs(q);
  const batch = snapshot.docs.map((d) => {
    const ref = doc(db, `users/${uid}/notifications`, d.id);
    return { ref, data: { read: true } };
  });

  // Update each notification
  for (const item of batch) {
    await updateDoc(item.ref, item.data);
  }
}

export async function getUnreadNotificationCount(uid: string): Promise<number> {
  const db = getDb();
  const notifRef = collection(db, `users/${uid}/notifications`);
  const q = query(notifRef, where('read', '==', false));

  const snapshot = await getDocs(q);
  return snapshot.size;
}

// ─── Collections/Albums ───────────────────────────────────────────

function mapDocToCollection(docSnap: { id: string; data: () => DocumentData }): Collection {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    ownerUid: data.ownerUid || '',
    title: data.title || '',
    description: data.description || '',
    coverImage: data.coverImage,
    postIds: data.postIds || [],
    postCount: data.postCount || 0,
    visibility: data.visibility || 'public',
    tags: data.tags || [],
    likesCount: data.likesCount || 0,
    likedBy: data.likedBy || [],
    createdAt: data.createdAt || Timestamp.now(),
    updatedAt: data.updatedAt || Timestamp.now(),
  };
}

export async function createCollection(payload: CollectionCreatePayload): Promise<Collection> {
  const db = getDb();
  const collectionsRef = collection(db, 'collections');
  const now = Timestamp.now();

  const docRef = await addDoc(collectionsRef, {
    ...payload,
    postCount: payload.postIds.length,
    likesCount: 0,
    likedBy: [],
    createdAt: now,
    updatedAt: now,
  });

  return {
    id: docRef.id,
    ...payload,
    postCount: payload.postIds.length,
    likesCount: 0,
    likedBy: [],
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateCollection(collectionId: string, updates: Partial<CollectionCreatePayload>): Promise<void> {
  const db = getDb();
  const colRef = doc(db, 'collections', collectionId);
  const updateData: any = { ...updates, updatedAt: Timestamp.now() };
  if (updates.postIds) {
    updateData.postCount = updates.postIds.length;
  }
  await updateDoc(colRef, updateData);
}

export async function deleteCollection(collectionId: string): Promise<void> {
  const db = getDb();
  const colRef = doc(db, 'collections', collectionId);
  await deleteDoc(colRef);
}

export async function addPostToCollection(collectionId: string, postId: string): Promise<void> {
  const db = getDb();
  const colRef = doc(db, 'collections', collectionId);
  await updateDoc(colRef, {
    postIds: arrayUnion(postId),
    postCount: increment(1),
    updatedAt: Timestamp.now(),
  });
}

export async function removePostFromCollection(collectionId: string, postId: string): Promise<void> {
  const db = getDb();
  const colRef = doc(db, 'collections', collectionId);
  await updateDoc(colRef, {
    postIds: arrayRemove(postId),
    postCount: increment(-1),
    updatedAt: Timestamp.now(),
  });
}

export async function toggleLikeCollection(collectionId: string, userUid: string): Promise<void> {
  const db = getDb();
  const colRef = doc(db, 'collections', collectionId);
  const snap = await getDoc(colRef);

  if (!snap.exists()) return;

  const data = snap.data();
  const likedBy: string[] = data.likedBy || [];
  const hasLiked = likedBy.includes(userUid);

  if (hasLiked) {
    await updateDoc(colRef, {
      likedBy: arrayRemove(userUid),
      likesCount: increment(-1),
    });
  } else {
    await updateDoc(colRef, {
      likedBy: arrayUnion(userUid),
      likesCount: increment(1),
    });
  }
}

export function subscribeToUserCollections(
  ownerUid: string,
  callback: (collections: Collection[]) => void,
): () => void {
  const db = getDb();
  const collectionsRef = collection(db, 'collections');
  const q = query(
    collectionsRef,
    where('ownerUid', '==', ownerUid),
    orderBy('updatedAt', 'desc'),
  );

  return onSnapshot(q, (snapshot) => {
    const collections = snapshot.docs.map(mapDocToCollection);
    callback(collections);
  });
}

export async function getCollection(collectionId: string): Promise<Collection | null> {
  const db = getDb();
  const colRef = doc(db, 'collections', collectionId);
  const snap = await getDoc(colRef);
  if (!snap.exists()) return null;
  return mapDocToCollection(snap);
}

// ─── Gear Profile ─────────────────────────────────────────────────

export async function getGearProfile(uid: string): Promise<GearProfile | null> {
  const db = getDb();
  const gearRef = doc(db, 'gearProfiles', uid);
  const snap = await getDoc(gearRef);
  if (!snap.exists()) return null;
  return snap.data() as GearProfile;
}

export async function updateGearProfile(uid: string, updates: Partial<GearProfile>): Promise<void> {
  const db = getDb();
  const gearRef = doc(db, 'gearProfiles', uid);
  await updateDoc(gearRef, {
    ...updates,
    uid,
    updatedAt: Timestamp.now(),
  });
}

export async function createGearProfile(uid: string): Promise<GearProfile> {
  const db = getDb();
  const gearRef = doc(db, 'gearProfiles', uid);
  const profile: Record<string, any> = {
    uid,
    items: [],
    updatedAt: Timestamp.now(),
  };
  await setDoc(gearRef, profile);
  return profile as GearProfile;
}

export async function addGearItem(uid: string, item: GearItem): Promise<void> {
  const db = getDb();
  const gearRef = doc(db, 'gearProfiles', uid);
  const snap = await getDoc(gearRef);

  if (!snap.exists()) {
    await createGearProfile(uid);
  }

  await updateDoc(gearRef, {
    items: arrayUnion(item),
    updatedAt: Timestamp.now(),
  });
}

export async function removeGearItem(uid: string, itemId: string): Promise<void> {
  const db = getDb();
  const gearRef = doc(db, 'gearProfiles', uid);
  const snap = await getDoc(gearRef);

  if (!snap.exists()) return;

  const data = snap.data();
  const items: GearItem[] = data.items || [];
  const updatedItems = items.filter((i) => i.id !== itemId);

  await updateDoc(gearRef, {
    items: updatedItems,
    updatedAt: Timestamp.now(),
  });
}

export function subscribeToGearProfile(
  uid: string,
  callback: (profile: GearProfile | null) => void,
): () => void {
  const db = getDb();
  const gearRef = doc(db, 'gearProfiles', uid);

  return onSnapshot(gearRef, (snap) => {
    if (!snap.exists()) {
      callback(null);
      return;
    }
    callback(snap.data() as GearProfile);
  });
}

// ─── User Roles ───────────────────────────────────────────────────

export async function getUserRole(uid: string): Promise<'user' | 'moderator' | 'admin'> {
  const db = getDb();
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return 'user';
  return snap.data().role || 'user';
}

export async function setUserRole(uid: string, role: 'user' | 'moderator' | 'admin'): Promise<void> {
  const db = getDb();
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, { role });
}

// ─── Feedback System ──────────────────────────────────────────────

export async function createFeedback(payload: {
  userId: string;
  userName: string;
  userEmail?: string;
  type: 'bug' | 'feature' | 'general' | 'support';
  subject: string;
  message: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
}): Promise<string> {
  const db = getDb();
  const feedbackRef = collection(db, 'feedback');
  const now = Timestamp.now();
  
  const docRef = await addDoc(feedbackRef, {
    ...payload,
    status: 'open',
    createdAt: now,
    updatedAt: now,
  });
  
  return docRef.id;
}

export function subscribeToFeedback(
  callback: (feedback: Array<{ id: string; [key: string]: any }>) => void,
  statusFilter?: string,
): () => void {
  const db = getDb();
  const feedbackRef = collection(db, 'feedback');
  
  let q;
  if (statusFilter) {
    q = query(feedbackRef, where('status', '==', statusFilter), orderBy('createdAt', 'desc'));
  } else {
    q = query(feedbackRef, orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(items);
  });
}

export async function updateFeedbackStatus(
  feedbackId: string,
  status: 'open' | 'in-progress' | 'resolved' | 'closed',
  adminUid?: string,
): Promise<void> {
  const db = getDb();
  const feedbackRef = doc(db, 'feedback', feedbackId);
  const updates: any = { status, updatedAt: Timestamp.now() };
  
  if (status === 'resolved' && adminUid) {
    updates.resolvedBy = adminUid;
    updates.resolvedAt = Timestamp.now();
  }
  
  await updateDoc(feedbackRef, updates);
}

export async function replyToFeedback(
  feedbackId: string,
  reply: string,
  adminUid: string,
): Promise<void> {
  const db = getDb();
  const feedbackRef = doc(db, 'feedback', feedbackId);
  await updateDoc(feedbackRef, {
    adminReply: reply,
    adminReplyAt: Timestamp.now(),
    status: 'resolved',
    resolvedBy: adminUid,
    resolvedAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  const feedbackSnap = await getDoc(feedbackRef);
  const feedbackData = feedbackSnap.data();
  if (feedbackData?.userUid && feedbackData.userUid !== adminUid) {
    await createNotification(feedbackData.userUid, {
      type: 'message',
      fromUid: adminUid,
      fromName: 'Admin',
      commentText: reply,
    });
  }
}

// ─── Content Reporting System ─────────────────────────────────────

export async function createReport(payload: {
  reportedBy: string;
  reportedByName: string;
  targetId: string;
  targetType: 'post' | 'comment' | 'user';
  reason: 'spam' | 'harassment' | 'hate-speech' | 'nudity' | 'violence' | 'misinformation' | 'copyright' | 'other';
  description?: string;
}): Promise<string> {
  const db = getDb();
  const reportsRef = collection(db, 'reports');
  const now = Timestamp.now();
  
  const docRef = await addDoc(reportsRef, {
    ...payload,
    status: 'pending',
    createdAt: now,
  });
  
  return docRef.id;
}

export function subscribeToReports(
  callback: (reports: Array<{ id: string; [key: string]: any }>) => void,
  statusFilter?: string,
): () => void {
  const db = getDb();
  const reportsRef = collection(db, 'reports');
  
  let q;
  if (statusFilter) {
    q = query(reportsRef, where('status', '==', statusFilter), orderBy('createdAt', 'desc'));
  } else {
    q = query(reportsRef, orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(items);
  });
}

export async function updateReportStatus(
  reportId: string,
  status: 'pending' | 'reviewed' | 'action-taken' | 'dismissed',
  reviewedBy: string,
  actionTaken?: 'none' | 'content-removed' | 'user-warned' | 'user-banned',
): Promise<void> {
  const db = getDb();
  const reportRef = doc(db, 'reports', reportId);
  const updates: any = {
    status,
    reviewedBy,
    reviewedAt: Timestamp.now(),
  };
  
  if (actionTaken) {
    updates.actionTaken = actionTaken;
  }
  
  await updateDoc(reportRef, updates);
}

// ─── Admin Stats ──────────────────────────────────────────────────

export async function getAdminStats(): Promise<{
  totalUsers: number;
  totalPosts: number;
  openFeedback: number;
  pendingReports: number;
}> {
  const db = getDb();
  
  // Get counts from collections
  const usersSnap = await getDocs(collection(db, 'users'));
  const postsSnap = await getDocs(collection(db, 'posts'));
  
  const feedbackQ = query(collection(db, 'feedback'), where('status', 'in', ['open', 'in-progress']));
  const feedbackSnap = await getDocs(feedbackQ);
  
  const reportsQ = query(collection(db, 'reports'), where('status', '==', 'pending'));
  const reportsSnap = await getDocs(reportsQ);
  
  return {
    totalUsers: usersSnap.size,
    totalPosts: postsSnap.size,
    openFeedback: feedbackSnap.size,
    pendingReports: reportsSnap.size,
  };
}

// ─── Fix Utilities ─────────────────────────────────────────────────

export async function fixCommentCounts(): Promise<void> {
  const db = getDb();
  const postsSnap = await getDocs(collection(db, 'posts'));

  for (const postDoc of postsSnap.docs) {
    const commentsSnap = await getDocs(collection(db, `posts/${postDoc.id}/comments`));
    await updateDoc(postDoc.ref, { commentsCount: commentsSnap.size });
  }
}
