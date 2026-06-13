import { colors, radius, spacing, typography } from '@/constants/theme';
import type { ChatMessage, PollData, PollOption } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

interface ChatBubbleProps {
  message: ChatMessage;
  isMine: boolean;
  showTimestamp?: boolean;
  isGroup?: boolean;
  senderName?: string;
  onVote?: (poll: PollData, optionIndex: number) => void;
  currentUserId?: string;
  onLongPress?: (message: ChatMessage) => void;
  onReact?: (message: ChatMessage) => void;
  onSwipeToReply?: (message: ChatMessage) => void;
  otherParticipantName?: string;
}

function formatMessageTime(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;

  return (
    date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
    ', ' +
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
}

function PollContent({ poll, isMine, onVote, currentUserId }: {
  poll: PollData;
  isMine: boolean;
  onVote?: (poll: PollData, optionIndex: number) => void;
  currentUserId?: string;
}) {
  const hasVoted = currentUserId
    ? poll.options.some((opt) => opt.votes.includes(currentUserId))
    : false;

  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes.length, 0);

  return (
    <View style={styles.pollContainer}>
      <View style={styles.pollHeader}>
        <Ionicons name="bar-chart" size={16} color={isMine ? '#FFF' : colors.primary} />
        <Text style={[styles.pollQuestion, isMine ? styles.textMine : styles.textOther]}>
          {poll.question}
        </Text>
      </View>

      {poll.options.map((option: PollOption, index: number) => {
        const voteCount = option.votes.length;
        const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
        const userVoted = currentUserId ? option.votes.includes(currentUserId) : false;

        return (
          <Pressable
            key={index}
            style={[
              styles.pollOption,
              isMine && styles.pollOptionMine,
              userVoted && styles.pollOptionVoted,
            ]}
            onPress={() => {
              if (!poll.isClosed && !hasVoted && onVote) {
                onVote(poll, index);
              }
            }}
            disabled={poll.isClosed || hasVoted}
          >
            <View style={styles.pollOptionBar}>
              <View
                style={[
                  styles.pollOptionFill,
                  { width: `${percentage}%` },
                  isMine ? styles.pollOptionFillMine : styles.pollOptionFillOther,
                ]}
              />
            </View>
            <View style={styles.pollOptionContent}>
              <Text style={[styles.pollOptionText, isMine ? styles.textMine : styles.textOther]}>
                {option.text}
              </Text>
              <Text style={[styles.pollOptionVotes, isMine ? styles.timeMine : styles.timeOther]}>
                {voteCount} {voteCount === 1 ? 'vote' : 'votes'} ({percentage}%)
              </Text>
            </View>
            {userVoted && (
              <Ionicons name="checkmark-circle" size={16} color={isMine ? '#FFF' : colors.primary} />
            )}
          </Pressable>
        );
      })}

      <View style={styles.pollFooter}>
        <Text style={[styles.pollFooterText, isMine ? styles.timeMine : styles.timeOther]}>
          {totalVotes} total votes
          {poll.isClosed ? ' • Poll closed' : ''}
        </Text>
      </View>
    </View>
  );
}

export function ChatBubble({
  message,
  isMine,
  showTimestamp = true,
  isGroup = false,
  senderName,
  onVote,
  currentUserId,
  onLongPress,
  onReact,
  onSwipeToReply,
  otherParticipantName,
}: ChatBubbleProps) {
  const isRead = isMine && message.readBy.length > 1;
  const messageType = message.type || 'text';

  function renderSwipeActions() {
    return (
      <View style={[styles.swipeAction, isMine ? styles.swipeActionMine : styles.swipeActionOther]}>
        <Pressable
          style={styles.swipeReplyButton}
          onPress={() => onSwipeToReply?.(message)}
          accessibilityRole="button"
          accessibilityLabel="Reply to this message"
        >
          <Ionicons name="arrow-undo" size={20} color="#FFF" />
          <Text style={styles.swipeReplyText}>Reply</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowOther]}>
      <Swipeable
        renderLeftActions={onSwipeToReply ? renderSwipeActions : undefined}
        renderRightActions={onSwipeToReply ? renderSwipeActions : undefined}
        overshootRight={false}
        overshootLeft={false}
        leftThreshold={40}
        rightThreshold={40}
      >
        <Pressable
          onLongPress={onLongPress ? () => onLongPress(message) : undefined}
          style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}
          disabled={!onLongPress}
          accessibilityRole="button"
          accessibilityLabel={isMine ? 'Your message' : `Message from ${senderName || 'sender'}`}
        >
        {isGroup && !isMine && senderName && showTimestamp && (
          <Text style={styles.senderName}>{senderName}</Text>
        )}

        {/* Image Attachment */}
        {messageType === 'image' && message.imageUrl && (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: message.imageUrl }}
              style={styles.messageImage}
              resizeMode="cover"
            />
          </View>
        )}

        {/* Poll */}
        {messageType === 'poll' && message.poll && (
          <PollContent
            poll={message.poll}
            isMine={isMine}
            onVote={onVote}
            currentUserId={currentUserId}
          />
        )}

        {/* Text */}
        {message.text && (
          <Text style={[styles.text, isMine ? styles.textMine : styles.textOther]}>
            {message.text}
          </Text>
        )}

        {/* Reactions */}
        {message.reactions && Object.keys(message.reactions).length > 0 && (
          <View style={styles.reactionsRow}>
            {Object.entries(message.reactions).map(([emoji, users]) => (
              <Pressable
                key={emoji}
                style={[
                  styles.reactionPill,
                  users.includes(currentUserId || '') && styles.reactionPillActive,
                ]}
                onPress={() => onReact?.(message)}
                accessibilityRole="button"
                accessibilityLabel={`${emoji} reaction by ${users.length} people. Tap to toggle.`}
              >
                <Text style={styles.reactionEmoji}>{emoji}</Text>
                <Text
                  style={[
                    styles.reactionCount,
                    users.includes(currentUserId || '') && styles.reactionCountActive,
                  ]}
                >
                  {users.length}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {showTimestamp && (
          <View style={styles.meta}>
            <Text style={[styles.time, isMine ? styles.timeMine : styles.timeOther]}>
              {formatMessageTime(message.timestamp)}
            </Text>
            {isMine && isRead && otherParticipantName && (
              <Text style={styles.seenText}>Seen</Text>
            )}
            {isMine && !isRead && (
              <Ionicons name="checkmark" size={14} color={colors.textSecondary} />
            )}
          </View>
        )}
        </Pressable>
      </Swipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
  width: '100%',
  paddingHorizontal: spacing.md,
  paddingVertical: 2,
},
  rowMine: {
    justifyContent: 'flex-end',
  },
  rowOther: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  alignSelf: 'flex-start',
    overflow: 'hidden',
    gap: 2,
  },
 bubbleMine: {
  backgroundColor: colors.primary,
  borderBottomRightRadius: 4,
  alignSelf: 'flex-end',
},
  bubbleOther: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  senderName: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
    marginBottom: 2,
  },
  text: {
    ...typography.body,
    lineHeight: 20,
    
  },
  textMine: {
    color: '#FFF',
  },
  textOther: {
    color: colors.text,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
    alignSelf: 'flex-end',
  },
  time: {
    ...typography.caption,
    fontSize: 10,
  },
  timeMine: {
    color: 'rgba(255,255,255,0.7)',
  },
  timeOther: {
    color: colors.textSecondary,
  },

  // Swipe actions
  swipeAction: {
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  swipeActionMine: {
    alignItems: 'flex-end',
  },
  swipeActionOther: {
    alignItems: 'flex-start',
  },
  swipeReplyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  swipeReplyText: {
    ...typography.caption,
    color: '#FFF',
    fontWeight: '600',
  },

  // Reactions
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.xs,
    gap: 4,
  },
  reactionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  reactionPillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '20',
  },
  reactionEmoji: {
    fontSize: 14,
  },
  reactionCount: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
  },
  reactionCountActive: {
    color: colors.primary,
  },

  // Image styles
  imageContainer: {
    borderRadius: radius.md,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  messageImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.md,
    maxHeight: 250,
  },

  // Poll styles
  pollContainer: {
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  pollHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  pollQuestion: {
    ...typography.body,
    fontWeight: '600',
    flex: 1,
  },
  pollOption: {
    position: 'relative',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: spacing.sm,
    overflow: 'hidden',
  },
  pollOptionMine: {
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  pollOptionVoted: {
    borderColor: colors.primary,
  },
  pollOptionBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  pollOptionFill: {
    height: '100%',
    borderRadius: radius.md,
  },
  pollOptionFillMine: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  pollOptionFillOther: {
    backgroundColor: colors.primary + '30',
  },
  pollOptionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1,
  },
  pollOptionText: {
    ...typography.body,
    flex: 1,
  },
  pollOptionVotes: {
    ...typography.caption,
    fontSize: 11,
  },
  pollFooter: {
    marginTop: spacing.xs,
  },
  pollFooterText: {
    ...typography.caption,
    fontSize: 11,
  },
  seenText: {
    fontSize: 11,
    color: '#4FC3F7',
  },
});