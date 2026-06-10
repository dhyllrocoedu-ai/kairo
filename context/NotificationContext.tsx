import {
  markAllNotificationsRead,
  markNotificationRead,
  subscribeToNotifications,
} from '@/lib/social';
import type { AppNotification, NotificationType } from '@/types';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user, firebaseReady } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Subscribe to Firebase notifications
  useEffect(() => {
    if (!user?.uid || !firebaseReady) return;

    const unsubscribe = subscribeToNotifications(user.uid, (firebaseNotifs) => {
      // Convert Firebase notifications to local format
      const mapped: AppNotification[] = firebaseNotifs.map((n) => ({
        id: n.id,
        type: mapFirebaseNotifType(n.type),
        title: getNotificationTitle(n),
        message: getNotificationBody(n),
        timestamp: n.createdAt?.toMillis?.() || Date.now(),
        read: n.read,
        actionUrl: n.postId ? `/post/${n.postId}` : n.fromUid ? `/profile/${n.fromUid}` : undefined,
        icon: n.fromPhoto,
      }));
      setNotifications(mapped);
    });

    return unsubscribe;
  }, [user?.uid, firebaseReady]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const addNotification = useCallback(
    (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
      const newNotification: AppNotification = {
        ...notification,
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        timestamp: Date.now(),
        read: false,
      };
      setNotifications((prev) => [newNotification, ...prev]);
    },
    [],
  );

  const markAsRead = useCallback(
    (id: string) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      // Mark in Firebase
      if (user?.uid && firebaseReady) {
        markNotificationRead(user.uid, id).catch(() => {});
      }
    },
    [user?.uid, firebaseReady],
  );

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    // Mark all in Firebase
    if (user?.uid && firebaseReady) {
      markAllNotificationsRead(user.uid).catch(() => {});
    }
  }, [user?.uid, firebaseReady]);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      removeNotification,
      clearAll,
    }),
    [notifications, unreadCount, addNotification, markAsRead, markAllAsRead, removeNotification, clearAll],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

// Helper to map Firebase notification type to local type
function mapFirebaseNotifType(type: string): NotificationType {
  switch (type) {
    case 'like':
      return 'favorite';
    case 'comment':
      return 'social';
    case 'follow':
      return 'social';
    case 'mention':
      return 'social';
    case 'message':
      return 'message';
    default:
      return 'system';
  }
}

// Helper to get notification title
function getNotificationTitle(n: any): string {
  switch (n.type) {
    case 'like':
      return `${n.fromName} liked your post`;
    case 'comment':
      return `${n.fromName} commented on your post`;
    case 'follow':
      return `${n.fromName} started following you`;
    case 'mention':
      return `${n.fromName} mentioned you`;
    case 'message':
      return n.fromName || 'New Message';
    default:
      return 'Notification';
  }
}

// Helper to get notification body
function getNotificationBody(n: any): string {
  if (n.type === 'comment' && n.commentText) {
    return n.commentText;
  }
  return '';
}

// Helper to get icon config for notification types
export function getNotificationIconConfig(type: NotificationType): { icon: string; color: string } {
  switch (type) {
    case 'message':
      return { icon: 'chatbubbles', color: '#00B4D8' };
    case 'favorite':
      return { icon: 'heart', color: '#E63946' };
    case 'system':
      return { icon: 'information-circle', color: '#6B7280' };
    case 'update':
      return { icon: 'download', color: '#22C55E' };
    case 'reminder':
      return { icon: 'alarm', color: '#F59E0B' };
    case 'social':
      return { icon: 'people', color: '#8B5CF6' };
    default:
      return { icon: 'notifications', color: '#6B7280' };
  }
}