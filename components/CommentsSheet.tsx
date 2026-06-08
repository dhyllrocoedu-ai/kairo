import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { createComment, deleteComment, subscribeToComments, toggleLikeComment } from '@/lib/social';
import type { Comment } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const { height } = Dimensions.get('window');
const SHEET_HEIGHT = height * 0.6;

interface CommentsSheetProps {
  visible: boolean;
  postId: string;
  postAuthorUid?: string;
  postImages?: string[];
  onClose: () => void;
}

export function CommentsSheet({ visible, postId, postAuthorUid, postImages, onClose }: CommentsSheetProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [loading, setLoading] = useState(false);
  const [showMenuForComment, setShowMenuForComment] = useState<Comment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (!postId) return;

    const unsub = subscribeToComments(postId, (c) => {
      setComments(c);
    });

    return unsub;
  }, [postId]);

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: SHEET_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  async function handleSendComment() {
    if (!user || !newComment.trim()) return;

    setLoading(true);
    try {
      await createComment(
        {
          postId,
          authorUid: user.uid,
          authorName: user.displayName || 'Anonymous',
          authorPhoto: user.photoURL || undefined,
          text: newComment.trim(),
          parentId: replyingTo?.id || undefined,
        },
        postAuthorUid,
        postImages,
      );
      setNewComment('');
      setReplyingTo(null);
    } catch (error) {
      console.error('Failed to post comment:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleLikeComment(commentId: string) {
    if (!user) return;
    try {
      await toggleLikeComment(postId, commentId, user.uid);
    } catch (error) {
      console.error('Failed to like comment:', error);
    }
  }

  function handleDeleteComment(comment: Comment) {
    setShowMenuForComment(null);
    Alert.alert(
      'Delete Comment',
      'Are you sure you want to delete this comment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await deleteComment(postId, comment.id);
            } catch (error) {
              console.error('Failed to delete comment:', error);
              Alert.alert('Error', 'Failed to delete comment.');
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ],
    );
  }

  function formatTimestamp(timestamp: any): string {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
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

  function renderComment(comment: Comment, isReply: boolean = false) {
    const hasLiked = comment.likedBy?.includes(user?.uid || '');
    const replies = comments.filter((c) => c.parentId === comment.id);
    const isCommentOwner = user?.uid === comment.authorUid;

    return (
      <View key={comment.id} style={[styles.commentRow, isReply && styles.replyRow]}>
        <View style={styles.commentAvatar}>
          {comment.authorPhoto ? (
            <Image source={{ uri: comment.authorPhoto }} style={styles.commentAvatarImage} />
          ) : (
            <Ionicons name="person" size={16} color={colors.textMuted} />
          )}
        </View>

        <View style={styles.commentContent}>
          <View style={styles.commentBubble}>
            <View style={styles.commentHeader}>
              <Text style={styles.commentAuthor}>{comment.authorName}</Text>
              {isCommentOwner && (
                <Pressable
                  style={styles.commentMoreButton}
                  onPress={() => setShowMenuForComment(comment)}
                >
                  <Ionicons name="ellipsis-horizontal" size={16} color={colors.textMuted} />
                </Pressable>
              )}
            </View>
            <Text style={styles.commentText}>{comment.text}</Text>
          </View>

          <View style={styles.commentMeta}>
            <Text style={styles.commentTime}>{formatTimestamp(comment.createdAt)}</Text>
            <Pressable onPress={() => handleLikeComment(comment.id)}>
              <Text
                style={[
                  styles.commentLikeText,
                  hasLiked && styles.commentLikeTextActive,
                ]}
              >
                {comment.likesCount > 0 ? `${comment.likesCount} likes` : 'Like'}
              </Text>
            </Pressable>
            {!isReply && (
              <Pressable onPress={() => {
                setReplyingTo(comment);
                inputRef.current?.focus();
              }}>
                <Text style={styles.commentReplyText}>Reply</Text>
              </Pressable>
            )}
          </View>

          {/* Render replies */}
          {replies.length > 0 && (
            <View style={styles.repliesContainer}>
              {replies.map((reply) => renderComment(reply, true))}
            </View>
          )}
        </View>
      </View>
    );
  }

  // Only render top-level comments
  const topLevelComments = comments.filter((c) => !c.parentId);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <KeyboardAvoidingView
          style={styles.sheetContent}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 10}
        >
          {/* Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Header */}
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>
              Comments ({comments.length})
            </Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </Pressable>
          </View>

          {/* Comments List */}
          <ScrollView
            style={styles.commentsList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.commentsListContent}
            keyboardShouldPersistTaps="handled"
          >
            {topLevelComments.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="chatbubble-ellipses-outline" size={48} color={colors.textMuted} />
                <Text style={styles.emptyText}>No comments yet</Text>
                <Text style={styles.emptySubtext}>Be the first to share your thoughts!</Text>
              </View>
            ) : (
              topLevelComments.map((comment) => renderComment(comment))
            )}
          </ScrollView>

          {/* Reply indicator */}
          {replyingTo && (
            <View style={styles.replyingIndicator}>
              <Text style={styles.replyingText}>
                Replying to <Text style={styles.replyingAuthor}>{replyingTo.authorName}</Text>
              </Text>
              <Pressable onPress={() => setReplyingTo(null)}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          )}

          {/* Comment Options Menu */}
          <Modal
            visible={showMenuForComment !== null}
            transparent
            animationType="fade"
            onRequestClose={() => setShowMenuForComment(null)}
          >
            <Pressable style={styles.menuOverlay} onPress={() => setShowMenuForComment(null)}>
              <View style={styles.menuContent}>
                <Pressable
                  style={styles.menuItem}
                  onPress={() => handleDeleteComment(showMenuForComment!)}
                  disabled={isDeleting}
                >
                  <Ionicons name="trash-outline" size={20} color="#E74C3C" />
                  <Text style={[styles.menuItemText, styles.menuItemDestructive]}>
                    {isDeleting ? 'Deleting...' : 'Delete Comment'}
                  </Text>
                </Pressable>
                <View style={styles.menuDivider} />
                <Pressable style={styles.menuItem} onPress={() => setShowMenuForComment(null)}>
                  <Ionicons name="close-outline" size={20} color={colors.textMuted} />
                  <Text style={[styles.menuItemText, { color: colors.textMuted }]}>Cancel</Text>
                </Pressable>
              </View>
            </Pressable>
          </Modal>

          {/* Input */}
          {user ? (
            <View style={styles.inputRow}>
              <View style={styles.inputAvatar}>
                {user.photoURL ? (
                  <Image source={{ uri: user.photoURL }} style={styles.inputAvatarImage} />
                ) : (
                  <Ionicons name="person" size={16} color={colors.textMuted} />
                )}
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  ref={inputRef}
                  style={styles.input}
                  value={newComment}
                  onChangeText={setNewComment}
                  placeholder={replyingTo ? `Reply to ${replyingTo.authorName}...` : 'Add a comment...'}
                  placeholderTextColor={colors.textMuted}
                  multiline
                  maxLength={500}
                />
              </View>
              <Pressable
                style={[
                  styles.sendButton,
                  (!newComment.trim() || loading) && styles.sendButtonDisabled,
                ]}
                onPress={handleSendComment}
                disabled={!newComment.trim() || loading}
              >
                <Ionicons
                  name="send"
                  size={20}
                  color={newComment.trim() && !loading ? colors.primary : colors.textMuted}
                />
              </Pressable>
            </View>
          ) : (
            <View style={styles.signInPrompt}>
              <Text style={styles.signInText}>Sign in to comment</Text>
            </View>
          )}
        </KeyboardAvoidingView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    overflow: 'hidden',
  },
  sheetContent: {
    flex: 1,
  },

  // Handle
  handleContainer: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },

  // Header
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitle: {
    ...typography.subheading,
    color: colors.text,
  },

  // Comments List
  commentsList: {
    flex: 1,
  },
  commentsListContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 3,
  },

  // Comment Row
  commentRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  replyRow: {
    marginLeft: spacing.xl,
    marginBottom: spacing.sm,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: spacing.sm,
  },
  commentAvatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  commentContent: {
    flex: 1,
  },
  commentBubble: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  commentAuthor: {
    ...typography.label,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 2,
  },
  commentText: {
    ...typography.body,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  commentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  commentTime: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
  },
  commentLikeText: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  commentLikeTextActive: {
    color: colors.primary,
  },
  commentReplyText: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },

  // Replies
  repliesContainer: {
    marginTop: spacing.sm,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyText: {
    ...typography.subheading,
    color: colors.text,
    marginTop: spacing.md,
  },
  emptySubtext: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },

  // Replying Indicator
  replyingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primary + '10',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  replyingText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  replyingAuthor: {
    fontWeight: '600',
    color: colors.primary,
  },

  // Input
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  inputAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  inputAvatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 40,
    maxHeight: 120,
  },
  input: {
    ...typography.body,
    color: colors.text,
    fontSize: 14,
    padding: 0,
  },
  sendButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },

  // Sign In Prompt
  signInPrompt: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  signInText: {
    ...typography.label,
    color: colors.textMuted,
  },

  // Comment Header
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  commentMoreButton: {
    padding: 2,
  },

  // More Menu
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  menuContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingBottom: spacing.xl * 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  menuItemText: {
    ...typography.subheading,
    color: colors.text,
  },
  menuItemDestructive: {
    color: '#E74C3C',
    fontWeight: '600',
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.lg,
  },
});
