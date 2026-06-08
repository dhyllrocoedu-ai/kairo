import { CommentsSheet } from '@/components/CommentsSheet';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { base64ToImageUri, isBase64Image } from '@/lib/imageUtils';
import { deletePost, getPost, toggleLikePost, toggleSavePost } from '@/lib/social';
import type { Post } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasLiked, setHasLiked] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwner = user?.uid === post?.authorUid;

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    getPost(id)
      .then((p) => {
        setPost(p);
        setHasLiked(p?.likedBy?.includes(user?.uid || '') || false);
        setHasSaved(p?.savedBy?.includes(user?.uid || '') || false);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Failed to load post:', error);
        Alert.alert('Error', 'Failed to load post.');
        setLoading(false);
      });
  }, [id, user?.uid]);

  async function handleLike() {
    if (!user || !post) return;
    try {
      setHasLiked(!hasLiked);
      await toggleLikePost(
        post.id,
        user.uid,
        user.displayName || 'Anonymous',
        user.photoURL || undefined,
      );
    } catch (error) {
      console.error('Failed to like post:', error);
      setHasLiked(hasLiked);
    }
  }

  async function handleSave() {
    if (!user || !post) return;
    try {
      setHasSaved(!hasSaved);
      await toggleSavePost(post.id, user.uid);
    } catch (error) {
      console.error('Failed to save post:', error);
      setHasSaved(hasSaved);
    }
  }

  function handleEdit() {
    setShowMenu(false);
    router.push(`/post/edit/${post?.id}` as any);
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
            if (!post) return;
            setIsDeleting(true);
            try {
              await deletePost(post.id);
              Alert.alert('Success', 'Post deleted successfully.');
              router.back();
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

  function formatTimestamp(timestamp: any): string {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title="Post" showBack onBackPress={() => router.back()} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!post) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title="Post" showBack onBackPress={() => router.back()} />
        <View style={styles.emptyState}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Post not found</Text>
          <Pressable style={styles.emptyButton} onPress={() => router.back()}>
            <Text style={styles.emptyButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader
        title="Post"
        showBack
        onBackPress={() => router.back()}
        rightAction={
          <View style={styles.headerActions}>
            <Pressable onPress={handleSave} style={styles.headerActionButton}>
              <Ionicons
                name={hasSaved ? 'bookmark' : 'bookmark-outline'}
                size={24}
                color={hasSaved ? colors.primary : colors.textMuted}
              />
            </Pressable>
            {isOwner && (
              <Pressable onPress={() => setShowMenu(true)} style={styles.headerActionButton}>
                <Ionicons name="ellipsis-horizontal" size={24} color={colors.textMuted} />
              </Pressable>
            )}
          </View>
        }
      />

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Image Carousel */}
        {post.images && post.images.length > 0 && (
          <View style={styles.imageContainer}>
            <FlatList
              data={post.images}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => String(index)}
              renderItem={({ item }) => (
                <Image source={{ uri: isBase64Image(item) ? base64ToImageUri(item) : item }} style={styles.image} />
              )}
              onMomentumScrollEnd={(e) => {
                const index = Math.round(e.nativeEvent.contentOffset.x / width);
                setCurrentImageIndex(index);
              }}
            />
            {post.images.length > 1 && (
              <View style={styles.imageDots}>
                {post.images.map((_, index) => (
                  <View
                    key={index}
                    style={[styles.dot, index === currentImageIndex && styles.dotActive]}
                  />
                ))}
              </View>
            )}
          </View>
        )}

        {/* Author & Actions */}
        <View style={styles.authorSection}>
          <View style={styles.authorRow}>
            <View style={styles.authorAvatar}>
              {post.authorPhoto ? (
                <Image source={{ uri: post.authorPhoto }} style={styles.authorAvatarImage} />
              ) : (
                <Ionicons name="person" size={20} color={colors.textMuted} />
              )}
            </View>
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>{post.authorName}</Text>
              <Text style={styles.postTime}>{formatTimestamp(post.createdAt)}</Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <Pressable style={styles.actionButton} onPress={handleLike}>
              <Ionicons
                name={hasLiked ? 'heart' : 'heart-outline'}
                size={24}
                color={hasLiked ? '#E74C3C' : colors.text}
              />
              <Text style={[styles.actionText, hasLiked && styles.actionTextActive]}>
                {post.likesCount || 0}
              </Text>
            </Pressable>

            <Pressable style={styles.actionButton} onPress={() => setShowComments(true)}>
              <Ionicons name="chatbubble-outline" size={24} color={colors.text} />
              <Text style={styles.actionText}>{post.commentsCount || 0}</Text>
            </Pressable>

            <Pressable style={styles.actionButton}>
              <Ionicons name="paper-plane-outline" size={24} color={colors.text} />
            </Pressable>
          </View>
        </View>

        {/* Caption */}
        <View style={styles.captionSection}>
          <Text style={styles.captionText}>
            <Text style={styles.captionAuthor}>{post.authorName}</Text>{' '}
            {post.caption}
          </Text>
        </View>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <View style={styles.tagsSection}>
            {post.tags.map((tag) => (
              <Text key={tag} style={styles.tag}>
                #{tag}
              </Text>
            ))}
          </View>
        )}

        {/* Gear & Location */}
        {(post.gear || post.locationName) && (
          <View style={styles.metaSection}>
            {post.gear && (
              <View style={styles.metaRow}>
                <Ionicons name="camera" size={16} color={colors.textMuted} />
                <Text style={styles.metaText}>{post.gear}</Text>
              </View>
            )}
            {post.locationName && (
              <View style={styles.metaRow}>
                <Ionicons name="location" size={16} color={colors.textMuted} />
                <Text style={styles.metaText}>{post.locationName}</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Comments Sheet */}
      <CommentsSheet
        visible={showComments}
        postId={post.id}
        postAuthorUid={post.authorUid}
        postImages={post.images}
        onClose={() => setShowComments(false)}
      />

      {/* More Options Menu */}
      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <Pressable style={styles.menuOverlay} onPress={() => setShowMenu(false)}>
          <View style={styles.menuContent}>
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
            <Pressable style={styles.menuItem} onPress={() => setShowMenu(false)}>
              <Ionicons name="close-outline" size={20} color={colors.textMuted} />
              <Text style={[styles.menuItemText, { color: colors.textMuted }]}>Cancel</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },

  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Empty State
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    ...typography.subheading,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  emptyButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
  },
  emptyButtonText: {
    ...typography.label,
    color: '#FFF',
    fontWeight: '600',
  },

  // Image Carousel
  imageContainer: {
    position: 'relative',
  },
  image: {
    width,
    height: width,
    backgroundColor: colors.surface,
  },
  imageDots: {
    position: 'absolute',
    bottom: spacing.md,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  dotActive: {
    backgroundColor: '#FFF',
    width: 18,
  },

  // Author Section
  authorSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: spacing.sm,
  },
  authorAvatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    ...typography.label,
    color: colors.text,
    fontWeight: '600',
  },
  postTime: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },

  // Action Row
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    ...typography.label,
    color: colors.text,
    fontSize: 14,
  },
  actionTextActive: {
    color: '#E74C3C',
    fontWeight: '600',
  },

  // Caption
  captionSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  captionText: {
    ...typography.body,
    color: colors.text,
    lineHeight: 22,
  },
  captionAuthor: {
    fontWeight: '600',
  },

  // Tags
  tagsSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  tag: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '500',
  },

  // Meta
  metaSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl * 3,
    gap: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    ...typography.caption,
    color: colors.textMuted,
  },

  // Header Actions
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerActionButton: {
    padding: spacing.xs,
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
