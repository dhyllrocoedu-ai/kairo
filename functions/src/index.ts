import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';

// Initialize Firebase Admin SDK
admin.initializeApp();

const db = admin.firestore();

// Expo Push API endpoint
const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

interface NotificationPayload {
  to: string; // Expo push token
  title: string;
  body: string;
  data?: Record<string, any>;
  sound?: 'default' | null;
  badge?: number;
}

/**
 * Send a push notification via Expo Push API
 */
async function sendExpoPushNotification(payload: NotificationPayload): Promise<void> {
  try {
    const response = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        to: payload.to,
        title: payload.title,
        body: payload.body,
        data: payload.data,
        sound: payload.sound || 'default',
        badge: payload.badge,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      functions.logger.error('Expo push API error:', errorText);
    } else {
      const result = await response.json();
      functions.logger.info('Push notification sent:', result);
    }
  } catch (error) {
    functions.logger.error('Failed to send push notification:', error);
  }
}

/**
 * Get user's push token from Firestore
 */
async function getUserPushToken(uid: string): Promise<string | null> {
  const userDoc = await db.collection('users').doc(uid).get();
  if (!userDoc.exists) return null;
  const data = userDoc.data();
  return data?.pushToken || null;
}

/**
 * Cloud Function triggered when a notification document is created in Firestore.
 * Sends a push notification to the target user via Expo Push API.
 */
export const sendPushNotification = functions.firestore
  .document('notifications/{notificationId}')
  .onCreate(async (snapshot) => {
    const notification = snapshot.data();
    const targetUid = notification.targetUid;

    if (!targetUid) {
      functions.logger.warn('Notification missing targetUid');
      return;
    }

    // Don't send push if user is the actor (self-action)
    if (notification.actorUid === targetUid) {
      return;
    }

    // Get target user's push token
    const pushToken = await getUserPushToken(targetUid);
    if (!pushToken) {
      functions.logger.info(`No push token for user ${targetUid}`);
      return;
    }

    // Build notification message based on type
    let title = 'Kairo';
    let body = '';
    const data: Record<string, any> = {
      type: notification.type,
      postId: notification.postId || '',
      actorUid: notification.actorUid || '',
    };

    switch (notification.type) {
      case 'like':
        title = 'New Like ❤️';
        body = `${notification.actorName || 'Someone'} liked your post`;
        break;
      case 'comment':
        title = 'New Comment 💬';
        body = `${notification.actorName || 'Someone'} commented on your post`;
        break;
      case 'follow':
        title = 'New Follower 👤';
        body = `${notification.actorName || 'Someone'} started following you`;
        data.type = 'profile';
        data.actorUid = notification.actorUid;
        break;
      default:
        title = 'Kairo';
        body = notification.message || 'You have a new notification';
    }

    await sendExpoPushNotification({
      to: pushToken,
      title,
      body,
      data,
      sound: 'default',
    });
  });

/**
 * HTTP endpoint to send a test push notification.
 * Usage: POST /sendTestPush with { uid: "user_id", title: "...", body: "..." }
 */
export const sendTestPush = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).send('Method not allowed');
    return;
  }

  const { uid, title, body } = req.body;

  if (!uid || !title || !body) {
    res.status(400).send('Missing required fields: uid, title, body');
    return;
  }

  const pushToken = await getUserPushToken(uid);
  if (!pushToken) {
    res.status(404).send(`No push token found for user ${uid}`);
    return;
  }

  await sendExpoPushNotification({
    to: pushToken,
    title,
    body,
    data: { type: 'test' },
    sound: 'default',
  });

  res.status(200).json({ success: true, message: 'Test push sent' });
});