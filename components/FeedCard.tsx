import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { base64ToImageUri, isBase64Image } from '@/lib/imageUtils';
import { deletePost, toggleLikePost, toggleSavePost } from '@/lib/social';
import type { Post } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - spacing.lg * 2;

interface FeedCardProps {
  post: Post;
  onOpenComments?: () => void;
  onOpenFullscreen?: () => void;
  onAuthorPress?: () => void;
  onPostDeleted?: (postId: string) => void;
}

export function FeedCard({ post, onOpenComments, onOpenFullscreen, onAuthorPress, onPostDeleted }: FeedCardProps) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likedBy?.includes(user?.uid || '') || false);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [saved, setSaved] = useState(post.savedBy?.includes(user?.uid || '') || false);
  const [showHeart, setShowHeart] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const heartScale = new Animated.Value(0);
  const heartOpacity = new Animated.Value(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const hasLiked = liked;
  const isOwner = user?.uid === post.authorUid;

  async function handleLike() {
    if (!user) return;

    // Optimistic update
    setLiked(!hasLiked);
    setLikesCount(hasLiked ? likesCount - 1 : likesCount + 1);

    try {
      await toggleLikePost(
        post.id,
        user.uid,
        user.displayName || 'Anonymous',
        user.photoURL || undefined,
      );
    } catch {
      // Revert on error
      setLiked(hasLiked);
      setLikesCount(post.likesCount);
    }
  }

  async function handleSave() {
    if (!user) return;

    setSaved(!saved);
    try {
      await toggleSavePost(post.id, user.uid);
    } catch {
      setSaved(saved);
    }
  }

  function handleEdit() {
    setShowMenu(false);
    router.push(`/post/edit/${post.id}` as any);
  }

  function handleDelete() {
    setShowMenu(false);
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await deletePost(post.id);
              onPostDeleted?.(post.id);
            } catch (error) {
              console.error('Failed to delete post:', error);
              Alert.alert('Error', 'Failed to delete post. Please try again.');
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ],
    );
  }

  function handleDoubleTap() {
    if (!user) return;

    if (!hasLiked) {
      setLiked(true);
      setLikesCount(likesCount + 1);
      toggleLikePost(
        post.id,
        user.uid,
        user.displayName || 'Anonymous',
        user.photoURL || undefined,
      ).catch(() => {
        setLiked(false);
        setLikesCount(post.likesCount);
      });
    }

    // Show heart animation
    setShowHeart(true);
    heartScale.setValue(0);
    heartOpacity.setValue(1);

    Animated.parallel([
      Animated.spring(heartScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.sequence([
        Animated.delay(600),
        Animated.timing(heartOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => setShowHeart(false));
  }

  function formatTimestamp(timestamp: any): string {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.authorRow} onPress={onAuthorPress}>
          <View style={styles.avatar}>
            {post.authorPhoto ? (
              <Image source={{ uri: post.authorPhoto }} style={styles.avatarImage} />
            ) : (
              <Ionicons name="person" size={20} color={colors.textSecondary} />
            )}
          </View>
          <View style={styles.authorInfo}>
            <Text style={styles.authorName}>{post.authorName}</Text>
            {post.locationName && (
              <Text style={styles.location}>
                <Ionicons name="location" size={10} color={colors.textMuted} /> {post.locationName}
              </Text>
            )}
          </View>
        </Pressable>
        <Pressable style={styles.moreButton} onPress={() => setShowMenu(true)}>
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.textMuted} />
        </Pressable>
      </View>

      {/* Image */}
      <View style={styles.imageContainer}>
        <Pressable onPress={onOpenFullscreen} onPressIn={handleDoubleTap} delayLongPress={300}>
          {post.images && post.images.length > 0 ? (
            <Image
              source={{ uri: isBase64Image(post.images[currentImageIndex]) ? base64ToImageUri(post.images[currentImageIndex]) : post.images[currentImageIndex] }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.image, styles.imagePlaceholder]}>
              <Ionicons name="image-outline" size={48} color={colors.textMuted} />
            </View>
          )}

          {/* Heart Animation Overlay */}
          {showHeart && (
            <Animated.View
              style={[
                styles.heartOverlay,
                {
                  transform: [{ scale: heartScale }],
                  opacity: heartOpacity,
                },
              ]}
            >
              <Ionicons name="heart" size={80} color="#FFF" />
            </Animated.View>
          )}

          {/* Image Pagination Dots */}
          {post.images && post.images.length > 1 && (
            <View style={styles.pagination}>
              {post.images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    index === currentImageIndex && styles.paginationDotActive,
                  ]}
                />
              ))}
            </View>
          )}
        </Pressable>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <View style={styles.actionsLeft}>
          <Pressable style={styles.actionButton} onPress={handleLike}>
            <Ionicons
              name={hasLiked ? 'heart' : 'heart-outline'}
              size={24}
              color={hasLiked ? colors.primary : colors.text}
            />
          </Pressable>
          <Pressable style={styles.actionButton} onPress={onOpenComments}>
            <Ionicons name="chatbubble-outline" size={22} color={colors.text} />
          </Pressable>
          <Pressable style={styles.actionButton}>
            <Ionicons name="paper-plane-outline" size={22} color={colors.text} />
          </Pressable>
        </View>
          <Pressable style={styles.actionButton} onPress={handleSave}>
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={saved ? colors.primary : colors.text}
            />
          </Pressable>
      </View>

      {/* Likes */}
      <View style={styles.likesRow}>
        <Text style={styles.likesText}>
          {likesCount.toLocaleString()} {likesCount === 1 ? 'like' : 'likes'}
        </Text>
      </View>

      {/* Caption */}
      {post.caption && (
        <View style={styles.captionRow}>
          <Text style={styles.caption}>
            <Text style={styles.captionAuthor}>{post.authorName}</Text>{' '}
            {post.caption}
          </Text>
        </View>
      )}

      {/* Comments Preview */}
      {post.commentsCount > 0 && (
        <Pressable style={styles.commentsRow} onPress={onOpenComments}>
          <Text style={styles.commentsText}>
            View all {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
          </Text>
        </Pressable>
      )}

      {/* Timestamp */}
      <Text style={styles.timestamp}>{formatTimestamp(post.createdAt)}</Text>

      {/* EXIF Data Bar */}
      {(post.cameraModel || post.lensModel || post.aperture || post.shutterSpeed || post.iso) && (
        <View style={styles.exifBar}>
          {post.cameraModel && (
            <View style={styles.exifItem}>
              <Ionicons name="camera" size={12} color={colors.accent} />
              <Text style={styles.exifText}>{post.cameraModel}</Text>
            </View>
          )}
          {post.lensModel && (
            <View style={styles.exifItem}>
              <Ionicons name="aperture" size={12} color={colors.accent} />
              <Text style={styles.exifText}>{post.lensModel}</Text>
            </View>
          )}
          {post.aperture && (
            <View style={styles.exifItem}>
              <Text style={styles.exifText}>{post.aperture}</Text>
            </View>
          )}
          {post.shutterSpeed && (
            <View style={styles.exifItem}>
              <Text style={styles.exifText}>{post.shutterSpeed}</Text>
            </View>
          )}
          {post.iso && (
            <View style={styles.exifItem}>
              <Text style={styles.exifText}>ISO {post.iso}</Text>
            </View>
          )}
        </View>
      )}

      {/* Category Tag */}
      {post.category && (
        <View style={[styles.categoryTag, { backgroundColor: colors.primary + 'CC' }]}>
          <Ionicons name="camera" size={10} color="#FFF" />
          <Text style={styles.categoryTagText}>
            {post.category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </Text>
        </View>
      )}

      {/* More Options Menu */}
      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <Pressable style={styles.menuOverlay} onPress={() => setShowMenu(false)}>
          <View style={styles.menuContent}>
            {isOwner && (
              <>
                <Pressable style={styles.menuItem} onPress={handleEdit}>
                  <Ionicons name="pencil-outline" size={20} color={colors.text} />
                  <Text style={styles.menuItemText}>Edit Post</Text>
                </Pressable>
                <View style={styles.menuDivider} />
                <Pressable style={styles.menuItem} onPress={handleDelete} disabled={isDeleting}>
                  <Ionicons name="trash-outline" size={20} color="#E74C3C" />
                  <Text style={[styles.menuItemText, styles.menuItemDestructive]}>
                    {isDeleting ? 'Deleting...' : 'Delete Post'}
                  </Text>
                </Pressable>
                <View style={styles.menuDivider} />
              </>
            )}
            <Pressable style={styles.menuItem} onPress={() => setShowMenu(false)}>
              <Ionicons name="close-outline" size={20} color={colors.textMuted} />
              <Text style={[styles.menuItemText, { color: colors.textMuted }]}>Cancel</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    ...typography.label,
    color: colors.text,
    fontWeight: '600',
  },
  location: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 1,
  },
  moreButton: {
    padding: spacing.xs,
  },

  // Image
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: CARD_WIDTH,
    height: CARD_WIDTH,
    backgroundColor: colors.surfaceElevated,
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -40,
    marginTop: -40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagination: {
    position: 'absolute',
    bottom: spacing.sm,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  paginationDotActive: {
    backgroundColor: '#FFF',
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  // Actions
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  actionsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  actionButton: {
    padding: spacing.xs,
  },

  // Likes
  likesRow: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  likesText: {
    ...typography.label,
    color: colors.text,
    fontWeight: '600',
  },

  // Caption
  captionRow: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  caption: {
    ...typography.body,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  captionAuthor: {
    fontWeight: '600',
  },

  // Comments
  commentsRow: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  commentsText: {
    ...typography.caption,
    color: colors.textMuted,
  },

  // Timestamp
  timestamp: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 10,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
    textTransform: 'uppercase',
  },

  // EXIF Bar
  exifBar: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceElevated,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  exifItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  exifText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },

  // Category Tag
  categoryTag: {
    position: 'absolute',
    top: spacing.md + 44,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  categoryTagText: {
    ...typography.caption,
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
