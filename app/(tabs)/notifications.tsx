import { NotificationItem } from '@/components/NotificationItem';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, spacing, typography } from '@/constants/theme';
import { useNotifications } from '@/context/NotificationContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function NotificationsScreen() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification, clearAll } =
    useNotifications();
  const insets = useSafeAreaInsets();
  const isAndroid = Platform.OS === 'android';

  function handlePress(notification: any) {
    markAsRead(notification.id);
    if (notification.actionUrl) {
      router.push(notification.actionUrl as any);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
      />

      {notifications.length > 0 && (
        <View style={styles.actions}>
          <Pressable style={styles.actionButton} onPress={markAllAsRead}>
            <Ionicons name="checkmark-done" size={16} color={colors.primary} />
            <Text style={styles.actionText}>Mark all read</Text>
          </Pressable>
          <Pressable style={styles.actionButton} onPress={clearAll}>
            <Ionicons name="trash" size={16} color={colors.textMuted} />
            <Text style={[styles.actionText, { color: colors.textMuted }]}>Clear all</Text>
          </Pressable>
        </View>
      )}

      {/* Calculate bottom padding for Android navigation bar */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: isAndroid ? Math.max(insets.bottom + spacing.xl, spacing.xl * 3) : spacing.xl * 3,
        }}
      >
        {notifications.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={64} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptyMessage}>
              When you get notifications, they'll appear here.
            </Text>
          </View>
        ) : (
          notifications.map((notif) => (
            <NotificationItem
              key={notif.id}
              notification={notif}
              onPress={handlePress}
              onDismiss={removeNotification}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.xs,
  },
  actionText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 3,
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.subheading,
    color: colors.textSecondary,
  },
  emptyMessage: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
});
