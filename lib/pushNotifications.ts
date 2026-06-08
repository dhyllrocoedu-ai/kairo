import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { getApps } from 'firebase/app';
import { doc, getFirestore, setDoc, Timestamp } from 'firebase/firestore';
import { Platform } from 'react-native';

// Configure how notifications are handled when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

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
  let token: string | null = null;

  // Skip push notifications in Expo Go (not fully supported)
  if (isExpoGo()) {
    console.log('[PushNotifications] Running in Expo Go - push notifications are limited. Use a development build for full support.');
    return null;
  }

  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#007AFF',
      });
    } catch (error) {
      console.warn('[PushNotifications] Failed to set notification channel:', error);
    }
  }

  if (Device.isDevice) {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('[PushNotifications] Push notification permission denied');
        return null;
      }

      const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
      if (!projectId) {
        console.warn('[PushNotifications] EXPO_PUBLIC_FIREBASE_PROJECT_ID not configured');
        return null;
      }

      const response = await Notifications.getExpoPushTokenAsync({
        projectId,
      });
      token = response.data;
      console.log('[PushNotifications] Push token registered successfully');
    } catch (error: any) {
      // Gracefully handle Expo Go and other errors
      const errorMsg = error?.message || '';
      if (errorMsg.includes('Expo Go') || errorMsg.includes('VALIDATION_ERROR')) {
        console.log('[PushNotifications] Push notifications not available in Expo Go. Use a development build instead.');
      } else {
        console.error('[PushNotifications] Failed to get Expo push token:', error);
      }
      return null;
    }
  } else {
    console.log('[PushNotifications] Push notifications not supported on simulators/emulators');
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
  onResponseReceived: (response: Notifications.NotificationResponse) => void,
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    onResponseReceived(response);
  });
}

/**
 * Set up foreground notification listener.
 * Returns the subscription for cleanup.
 */
export function setupForegroundNotificationListener(
  onNotificationReceived: (notification: Notifications.Notification) => void,
): Notifications.Subscription {
  return Notifications.addNotificationReceivedListener((notification) => {
    onNotificationReceived(notification);
  });
}

/**
 * Send a local notification (for testing purposes).
 */
export async function scheduleLocalNotification(title: string, body: string, data?: Record<string, any>): Promise<string> {
  return Notifications.scheduleNotificationAsync({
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
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

/**
 * Clear all notifications from the notification tray.
 */
export async function clearAllNotifications(): Promise<void> {
  await Notifications.dismissAllNotificationsAsync();
}

/**
 * Set the app badge count (iOS).
 */
export async function setBadgeCount(count: number): Promise<void> {
  await Notifications.setBadgeCountAsync(count);
}