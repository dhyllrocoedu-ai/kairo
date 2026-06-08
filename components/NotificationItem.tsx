import { colors, radius, spacing, typography } from '@/constants/theme';
import { getNotificationIconConfig } from '@/context/NotificationContext';
import type { AppNotification } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface NotificationItemProps {
  notification: AppNotification;
  onPress?: (notification: AppNotification) => void;
  onDismiss?: (id: string) => void;
}

function formatTimestamp(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function NotificationItem({ notification, onPress, onDismiss }: NotificationItemProps) {
  const iconConfig = getNotificationIconConfig(notification.type);
  const icon = notification.icon || iconConfig.icon;
  const iconColor = notification.iconColor || iconConfig.color;

  return (
    <Pressable
      style={[styles.container, !notification.read && styles.unread]}
      onPress={() => onPress?.(notification)}
    >
      <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
        <Ionicons name={icon as any} size={22} color={iconColor} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {notification.title}
        </Text>
        <Text style={styles.message} numberOfLines={2}>
          {notification.message}
        </Text>
        <Text style={styles.timestamp}>{formatTimestamp(notification.timestamp)}</Text>
      </View>

      {!notification.read && <View style={styles.unreadDot} />}

      {onDismiss && (
        <Pressable
          style={styles.dismissButton}
          onPress={() => onDismiss(notification.id)}
          hitSlop={8}
        >
          <Ionicons name="close" size={16} color={colors.textMuted} />
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  unread: {
    backgroundColor: colors.surfaceElevated,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
  },
  message: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  timestamp: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 4,
    flexShrink: 0,
  },
  dismissButton: {
    padding: 4,
    marginTop: -2,
  },
});