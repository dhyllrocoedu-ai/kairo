import { colors, spacing, typography } from '@/constants/theme';
import type { Chat } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface ChatListItemProps {
  chat: Chat;
  currentUid: string;
  onPress: () => void;
  onLongPress?: () => void;
}

function formatTimestamp(ts?: number): string {
  if (!ts) return '';
  const date = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString();
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function ChatListItem({ chat, currentUid, onPress, onLongPress }: ChatListItemProps) {
  const unreadCount = chat.unreadCount?.[currentUid] || 0;
  const isGroup = chat.type === 'group';

  // For direct chats, find the other participant's details
  const otherParticipant = chat.participantDetails?.find((p) => p.uid !== currentUid);
  const displayName = isGroup ? chat.name : (otherParticipant?.displayName || chat.name);
  const photoURL = isGroup ? undefined : otherParticipant?.photoURL;

  const isLastMessageFromMe = chat.lastMessage?.senderUid === currentUid;

  return (
    <Pressable
      style={styles.container}
      onPress={onPress}
      onLongPress={onLongPress}
      android_ripple={{ color: colors.border }}
      accessibilityRole="button"
      accessibilityLabel={`Chat with ${displayName}${unreadCount > 0 ? `, ${unreadCount} unread messages` : ''}`}
    >
      {/* Avatar */}
      <View style={styles.avatar}>
        {photoURL ? (
          <View style={styles.avatarImage} />
        ) : (
          <Text style={styles.avatarText}>{getInitials(displayName)}</Text>
        )}
        {isGroup && (
          <View style={styles.groupBadge}>
            <Ionicons name="people" size={10} color="#FFF" />
          </View>
        )}
        {!isGroup && otherParticipant?.isOnline && (
          <View style={styles.onlineDot} />
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.timestamp}>
            {formatTimestamp(chat.lastMessage?.timestamp || chat.updatedAt)}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {isLastMessageFromMe ? 'You: ' : ''}
            {chat.lastMessage?.text || 'Start a conversation'}
          </Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surface,
  },
  avatarText: {
    ...typography.subheading,
    color: '#FFF',
    fontWeight: '700',
  },
  groupBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#34C759',
    borderWidth: 2,
    borderColor: colors.background,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    ...typography.subheading,
    color: colors.text,
    flex: 1,
    marginRight: spacing.sm,
  },
  timestamp: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
    marginRight: spacing.sm,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    ...typography.caption,
    color: '#FFF',
    fontWeight: '700',
    fontSize: 11,
  },
});