import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { createComment, createReport, deleteComment, subscribeToComments, toggleLikeComment } from '@/lib/social';
import type { Comment } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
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
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportTargetComment, setReportTargetComment] = useState<Comment | null>(null);
  const [reportReason, setReportReason] = useState<string>('');
  const [reportDescription, setReportDescription] = useState('');
  const [reporting, setReporting] = useState(false);
  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const inputRef = useRef<TextInput>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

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

  // Handle keyboard show/hide to adjust sheet
  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      // Scroll to bottom when keyboard appears
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  async function handleSendComment() {
    if (!user || !newComment.trim()) return;

    setLoading(true);
    try {
      const commentData: {
        postId: string;
        authorUid: string;
        authorName: string;
        authorPhoto?: string;
        text: string;
        parentId?: string;
      } = {
        postId,
        authorUid: user.uid,
        authorName: user.displayName || 'Anonymous',
        text: newComment.trim(),
      };
      // Only include authorPhoto if it exists (Firestore rejects undefined)
      if (user.photoURL) {
        commentData.authorPhoto = user.photoURL;
      }
      if (replyingTo?.id) {
        commentData.parentId = replyingTo.id;
      }
      await createComment(commentData, postAuthorUid, postImages);
      setNewComment('');
      setReplyingTo(null);
      // Scroll to bottom to show the new comment
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 300);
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

  function handleReportComment(comment: Comment) {
    setShowMenuForComment(null);
    setReportTargetComment(comment);
    setReportReason('');
    setReportDescription('');
    setShowReportModal(true);
  }

  async function submitReport() {
    if (!user || !reportReason || !reportTargetComment) {
      Alert.alert('Reason Required', 'Please select a reason for reporting.');
      return;
    }
    setReporting(true);
    try {
      await createReport({
        reportedBy: user.uid,
        reportedByName: user.displayName || 'Anonymous',
        targetId: reportTargetComment.id,
        targetType: 'comment',
        reason: reportReason as any,
        description: reportDescription.trim() || undefined,
      });
      setShowReportModal(false);
      setReportTargetComment(null);
      Alert.alert('Report Submitted', 'Thank you for your report. Our team will review it.');
    } catch (error) {
      console.error('Failed to submit report:', error);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    } finally {
      setReporting(false);
    }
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
              <Pressable
                style={styles.commentMoreButton}
                onPress={() => setShowMenuForComment(comment)}
              >
                <Ionicons name="ellipsis-horizontal" size={16} color={colors.textMuted} />
              </Pressable>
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

      <Animated.View style={[
        styles.sheet, 
        { 
          transform: [{ translateY: slideAnim }],
          // On Android, move the sheet up AND increase height so input stays visible
          bottom: Platform.OS === 'android' ? keyboardHeight : 0,
          height: Platform.OS === 'android' ? SHEET_HEIGHT + keyboardHeight : SHEET_HEIGHT,
        }
      ]}>
        <View style={styles.sheetContent}>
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
            ref={scrollViewRef}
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
                {showMenuForComment && user?.uid === showMenuForComment.authorUid && (
                  <>
                    <Pressable
                      style={styles.menuItem}
                      onPress={() => handleDeleteComment(showMenuForComment)}
                      disabled={isDeleting}
                    >
                      <Ionicons name="trash-outline" size={20} color="#E74C3C" />
                      <Text style={[styles.menuItemText, styles.menuItemDestructive]}>
                        {isDeleting ? 'Deleting...' : 'Delete Comment'}
                      </Text>
                    </Pressable>
                    <View style={styles.menuDivider} />
                  </>
                )}
                {showMenuForComment && user?.uid !== showMenuForComment.authorUid && (
                  <>
                    <Pressable
                      style={styles.menuItem}
                      onPress={() => handleReportComment(showMenuForComment)}
                    >
                      <Ionicons name="flag-outline" size={20} color="#E74C3C" />
                      <Text style={[styles.menuItemText, { color: '#E74C3C' }]}>Report Comment</Text>
                    </Pressable>
                    <View style={styles.menuDivider} />
                  </>
                )}
                <Pressable style={styles.menuItem} onPress={() => setShowMenuForComment(null)}>
                  <Ionicons name="close-outline" size={20} color={colors.textMuted} />
                  <Text style={[styles.menuItemText, { color: colors.textMuted }]}>Cancel</Text>
                </Pressable>
              </View>
            </Pressable>
          </Modal>

          {/* Report Modal */}
          <Modal visible={showReportModal} transparent animationType="slide" onRequestClose={() => setShowReportModal(false)}>
            <View style={styles.reportOverlay}>
              <View style={styles.reportContent}>
                <View style={styles.reportHeader}>
                  <Text style={styles.reportTitle}>Report Comment</Text>
                  <Pressable onPress={() => { setShowReportModal(false); setReportTargetComment(null); }}>
                    <Ionicons name="close" size={24} color={colors.text} />
                  </Pressable>
                </View>
                <ScrollView style={styles.reportScroll} showsVerticalScrollIndicator={false}>
                  <Text style={styles.reportSubtitle}>Why are you reporting this comment?</Text>
                  {[
                    { value: 'spam', label: 'Spam', icon: 'mail-outline' },
                    { value: 'harassment', label: 'Harassment or Bullying', icon: 'sad-outline' },
                    { value: 'hate-speech', label: 'Hate Speech', icon: 'ban-outline' },
                    { value: 'nudity', label: 'Nudity or Sexual Content', icon: 'eye-off-outline' },
                    { value: 'violence', label: 'Violence or Harm', icon: 'warning-outline' },
                    { value: 'misinformation', label: 'Misinformation', icon: 'information-circle-outline' },
                    { value: 'other', label: 'Other', icon: 'ellipsis-horizontal-outline' },
                  ].map((reason) => (
                    <Pressable
                      key={reason.value}
                      style={[styles.reasonOption, reportReason === reason.value && styles.reasonOptionActive]}
                      onPress={() => setReportReason(reason.value)}
                    >
                      <Ionicons name={reason.icon as any} size={20} color={reportReason === reason.value ? '#FFF' : colors.textSecondary} />
                      <Text style={[styles.reasonOptionText, reportReason === reason.value && styles.reasonOptionTextActive]}>
                        {reason.label}
                      </Text>
                      {reportReason === reason.value && <Ionicons name="checkmark-circle" size={20} color="#FFF" />}
                    </Pressable>
                  ))}
                  {reportReason && (
                    <>
                      <Text style={[styles.reportSubtitle, { marginTop: spacing.md }]}>Additional details (optional)</Text>
                      <TextInput
                        style={styles.reportInput}
                        value={reportDescription}
                        onChangeText={setReportDescription}
                        placeholder="Provide more context..."
                        placeholderTextColor={colors.textMuted}
                        multiline
                        maxLength={500}
                        textAlignVertical="top"
                      />
                      <Text style={styles.charCount}>{reportDescription.length}/500</Text>
                    </>
                  )}
                </ScrollView>
                <View style={styles.reportActions}>
                  <Pressable style={[styles.reportBtn, styles.reportBtnCancel]} onPress={() => { setShowReportModal(false); setReportTargetComment(null); }}>
                    <Text style={styles.reportBtnCancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.reportBtn, styles.reportBtnSubmit, !reportReason && styles.reportBtnDisabled]}
                    onPress={submitReport}
                    disabled={!reportReason || reporting}
                  >
                    <Text style={styles.reportBtnSubmitText}>{reporting ? 'Submitting...' : 'Submit Report'}</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </Modal>

          {/* Input */}
          {user ? (
            <View style={styles.inputContainer}>
              <View style={styles.inputRow}>
                <TextInput
                  ref={inputRef}
                  style={styles.input}
                  value={newComment}
                  onChangeText={setNewComment}
                  placeholder={replyingTo ? `Reply to ${replyingTo.authorName}...` : 'Add a comment...'}
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  maxLength={500}
                  editable={!loading}
                  returnKeyType="default"
                />
                <Pressable
                  style={[
                    styles.sendButton,
                    newComment.trim() && !loading ? styles.sendButtonActive : styles.sendButtonDisabled,
                  ]}
                  onPress={handleSendComment}
                  disabled={!newComment.trim() || loading}
                >
                  <Ionicons
                    name="send"
                    size={20}
                    color={newComment.trim() && !loading ? '#FFF' : colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.signInPrompt}>
              <Text style={styles.signInText}>Sign in to comment</Text>
            </View>
          )}
        </View>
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  sheetContent: {
    flex: 1,
  },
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
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  commentsList: {
    flex: 1,
  },
  commentsListContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 3,
  },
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
    backgroundColor: colors.surface,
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
    borderRadius: 12,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  commentAuthor: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  commentMoreButton: {
    padding: 2,
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  commentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  commentTime: {
    fontSize: 11,
    color: colors.textMuted,
  },
  commentLikeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  commentLikeTextActive: {
    color: colors.primary,
  },
  commentReplyText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  repliesContainer: {
    marginTop: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.md,
  },
  emptySubtext: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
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
    fontSize: 12,
    color: colors.textSecondary,
  },
  replyingAuthor: {
    fontWeight: '600',
    color: colors.primary,
  },
  inputContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    maxHeight: 100,
    fontSize: 15,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  sendButtonActive: {
    backgroundColor: colors.primary,
  },
  sendButtonDisabled: {
    backgroundColor: colors.surfaceElevated,
  },
  signInPrompt: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  signInText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  menuContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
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
    fontSize: 16,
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
  reportOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  reportContent: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  reportTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  reportScroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    maxHeight: 350,
  },
  reportSubtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reasonOptionActive: {
    backgroundColor: '#E74C3C',
    borderColor: '#E74C3C',
  },
  reasonOptionText: {
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
  reasonOptionTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  reportInput: {
    fontSize: 14,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 80,
  },
  charCount: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  reportActions: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 2,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  reportBtn: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  reportBtnCancel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reportBtnCancelText: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  reportBtnSubmit: {
    backgroundColor: '#E74C3C',
  },
  reportBtnSubmitText: {
    fontSize: 15,
    color: '#FFF',
    fontWeight: '600',
  },
  reportBtnDisabled: {
    opacity: 0.5,
  },
});
