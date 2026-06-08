import * as Device from 'expo-device';
import { getApps } from 'firebase/app';
import { doc, getFirestore, setDoc, Timestamp } from 'firebase/firestore';
import { Platform } from 'react-native';

// Lazy import expo-notifications to avoid Expo Go errors during module load
let Notifications: typeof import('expo-notifications') | null = null;

function getNotifications(): typeof import('expo-notifications') | null {
  if (Notifications) return Notifications;
  try {
    const Notifs = require('expo-notifications');
    Notifications = Notifs;
    // Configure how notifications are handled when the app is in the foreground
    Notifs.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    return Notifs;
  } catch {
    console.log('[PushNotifications] expo-notifications not available');
    return null;
  }
}

/**
 * Check if running in Expo Go (push notifications not fully supported)
 */
function isExpoGo(): boolean {
  try {
    // @ts-ignore - expo-constants may not be installed
    const Constants = require('expo-constants');
    return Constants.default?.appOwnership === 'expo';
  } catch {
    return false;
  }
}

/**
 * Register for push notifications and return the Expo push token.
 * Returns null if permissions are denied or on unsupported platforms.
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  // Skip push notifications in Expo Go (not fully supported)
  if (isExpoGo()) {
    return null;
  }

  const Notifs = getNotifications();
  if (!Notifs) {
    return null;
  }

  let token: string | null = null;

  if (Platform.OS === 'android') {
    try {
      await Notifs.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifs.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#007AFF',
      });
    } catch (error) {
      // Silently ignore - notification channel setup is best effort
    }
  }

  if (Device.isDevice) {
    try {
      const { status: existingStatus } = await Notifs.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifs.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        return null;
      }

      const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
      if (!projectId) {
        return null;
      }

      const response = await Notifs.getExpoPushTokenAsync({
        projectId,
      });
      token = response.data;
    } catch (error: any) {
      // Silently handle Expo Go and other errors
      return null;
    }
  }

  return token;
}

/**
 * Save the user's push token to Firestore for later use when sending notifications.
 */
export async function savePushToken(userId: string, token: string): Promise<void> {
  const apps = getApps();
  if (apps.length === 0) throw new Error('Firebase not initialized');

  const db = getFirestore();
  const userRef = doc(db, 'users', userId);

  await setDoc(
    userRef,
    {
      pushToken: token,
      pushTokenUpdatedAt: Timestamp.now(),
    },
    { merge: true },
  );
}

/**
 * Remove the user's push token (e.g., on sign out or when disabling notifications).
 */
export async function removePushToken(userId: string): Promise<void> {
  const apps = getApps();
  if (apps.length === 0) throw new Error('Firebase not initialized');

  const db = getFirestore();
  const userRef = doc(db, 'users', userId);

  await setDoc(
    userRef,
    {
      pushToken: null,
    },
    { merge: true },
  );
}

/**
 * Set up notification response listener (when user taps a notification).
 * Returns the subscription for cleanup.
 */
export function setupNotificationResponseListener(
  onResponseReceived: (response: any) => void,
): any {
  const Notifs = getNotifications();
  if (!Notifs) return { remove: () => {} };
  return Notifs.addNotificationResponseReceivedListener((response) => {
    onResponseReceived(response);
  });
}

/**
 * Set up foreground notification listener.
 * Returns the subscription for cleanup.
 */
export function setupForegroundNotificationListener(
  onNotificationReceived: (notification: any) => void,
): any {
  const Notifs = getNotifications();
  if (!Notifs) return { remove: () => {} };
  return Notifs.addNotificationReceivedListener((notification) => {
    onNotificationReceived(notification);
  });
}

/**
 * Send a local notification (for testing purposes).
 */
export async function scheduleLocalNotification(title: string, body: string, data?: Record<string, any>): Promise<string> {
  const Notifs = getNotifications();
  if (!Notifs) return '';
  return Notifs.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: true,
    },
    trigger: null, // Send immediately
  });
}

/**
 * Get the current notification permissions status.
 */
export async function getNotificationPermissionsStatus(): Promise<'granted' | 'denied' | 'undetermined'> {
  const Notifs = getNotifications();
  if (!Notifs) return 'undetermined';
  const { status } = await Notifs.getPermissionsAsync();
  return status;
}

/**
 * Clear all notifications from the notification tray.
 */
export async function clearAllNotifications(): Promise<void> {
  const Notifs = getNotifications();
  if (!Notifs) return;
  await Notifs.dismissAllNotificationsAsync();
}

/**
 * Set the app badge count (iOS).
 */
export async function setBadgeCount(count: number): Promise<void> {
  const Notifs = getNotifications();
  if (!Notifs) return;
  await Notifs.setBadgeCountAsync(count);
}
