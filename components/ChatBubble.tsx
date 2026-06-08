import { colors, radius, spacing, typography } from '@/constants/theme';
import type { ChatMessage, PollData, PollOption } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

interface ChatBubbleProps {
  message: ChatMessage;
  isMine: boolean;
  showTimestamp?: boolean;
  isGroup?: boolean;
  senderName?: string;
  onVote?: (poll: PollData, optionIndex: number) => void;
  currentUserId?: string;
}

function formatMessageTime(ts: number): string {
  const date = new Date(ts);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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
}: ChatBubbleProps) {
  const isRead = isMine && message.readBy.length > 1;
  const messageType = message.type || 'text';

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowOther]}>
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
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

        {showTimestamp && (
          <View style={styles.meta}>
            <Text style={[styles.time, isMine ? styles.timeMine : styles.timeOther]}>
              {formatMessageTime(message.timestamp)}
            </Text>
            {isMine && (
              <Ionicons
                name={isRead ? 'checkmark-done' : 'checkmark'}
                size={14}
                color={isRead ? '#4FC3F7' : colors.textSecondary}
              />
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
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
  },
  bubbleMine: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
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

  // Image styles
  imageContainer: {
    marginBottom: spacing.xs,
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: radius.md,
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
});