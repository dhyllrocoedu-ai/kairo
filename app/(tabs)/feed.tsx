import { CommentsSheet } from '@/components/CommentsSheet';
import { FeedCard } from '@/components/FeedCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, layout, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { subscribeToFeed } from '@/lib/social';
import type { Post, PostCategory } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES: { label: string; value: PostCategory | 'all'; icon: string }[] = [
  { label: 'All', value: 'all', icon: 'grid' },
  { label: 'Landscape', value: 'landscape', icon: 'image' },
  { label: 'Portrait', value: 'portrait', icon: 'person' },
  { label: 'Street', value: 'street', icon: 'walk' },
  { label: 'Macro', value: 'macro', icon: 'bug' },
  { label: 'Wildlife', value: 'wildlife', icon: 'paw' },
  { label: 'Architecture', value: 'architecture', icon: 'business' },
  { label: 'Night', value: 'night', icon: 'moon' },
  { label: 'Film', value: 'film', icon: 'film' },
];

export default function FeedScreen() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<PostCategory | 'all'>('all');
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [commentsPost, setCommentsPost] = useState<Post | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const loadFeed = useCallback(() => {
    // Unsubscribe from previous feed
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }

    setLoading(true);

    const unsub = subscribeToFeed(
      {
        category: selectedCategory === 'all' ? undefined : selectedCategory,
        sortBy: 'newest',
        limit: 20,
      },
      (fetchedPosts) => {
        setPosts(fetchedPosts);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Feed error:', error);
        setLoading(false);
        setRefreshing(false);
      },
    );

    unsubscribeRef.current = unsub;
  }, [selectedCategory]);

  useEffect(() => {
    loadFeed();

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [loadFeed]);

  function handleRefresh() {
    setRefreshing(true);
    loadFeed();
  }

  function handleOpenComments(postId: string) {
    const post = posts.find((p) => p.id === postId);
    if (post) setCommentsPost(post);
    setCommentsPostId(postId);
  }

  async function handleSharePost(post: Post) {
    try {
      const shareMessage = `Check out this post by ${post.authorName}${post.caption ? `: ${post.caption}` : ''}`;
      await Share.share({ message: shareMessage });
    } catch (error) {
      console.error('Share error:', error);
    }
  }

  function renderHeader() {
    return (
      <View>
        {/* Screen Header matching Home style */}
        <ScreenHeader
          title="Kairo"
          subtitle="Community feed — scroll to explore"
          rightAction={
            <Pressable
              style={styles.topBarButton}
              onPress={() => router.push('/post/new' as any)}
            >
              <Ionicons name="add-circle" size={28} color={colors.primary} />
            </Pressable>
          }
        />

        {/* Category Filter */}
        <View style={styles.categoryScroll}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.value}
              style={[
                styles.categoryChip,
                selectedCategory === cat.value && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(cat.value)}
            >
              <Ionicons
                name={cat.icon as any}
                size={14}
                color={selectedCategory === cat.value ? '#FFF' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.categoryChipText,
                  selectedCategory === cat.value && styles.categoryChipTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

  function renderEmpty() {
    if (loading) return null;

    return (
      <View style={styles.emptyState}>
        <Ionicons name="images-outline" size={64} color={colors.textMuted} />
        <Text style={styles.emptyTitle}>No posts yet</Text>
        <Text style={styles.emptyText}>
          {selectedCategory === 'all'
            ? 'Be the first to share your shots!'
            : 'No posts in this category yet.'}
        </Text>
        {user && (
          <Pressable
            style={styles.emptyButton}
            onPress={() => router.push('/post/new' as any)}
          >
            <Ionicons name="camera" size={20} color="#FFF" />
            <Text style={styles.emptyButtonText}>Create Post</Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        {renderHeader()}

        {loading && posts.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading feed...</Text>
          </View>
        ) : (
          <FlatList
            data={posts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <FeedCard
                post={item}
                onOpenComments={() => handleOpenComments(item.id)}
                onOpenFullscreen={() => router.push(`/post/${item.id}`)}
                onAuthorPress={() => router.push(`/profile/${item.authorUid}`)}
                onShare={() => handleSharePost(item)}
              />
            )}
            ListEmptyComponent={renderEmpty}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}

        {/* Comments Sheet */}
        {commentsPostId && commentsPost && (
          <CommentsSheet
            postId={commentsPostId}
            postAuthorUid={commentsPost.authorUid}
            visible={true}
            onClose={() => {
              setCommentsPostId(null);
              setCommentsPost(null);
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },

  topBarButton: {
    padding: spacing.xs,
  },

  // Category Filter
  categoryScroll: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
    fontSize: 12,
  },
  categoryChipTextActive: {
    color: '#FFF',
  },

  // List
  listContent: {
    ...(Platform.OS === 'web'
      ? { maxWidth: layout.maxContentWidth, width: '100%', alignSelf: 'center' }
      : {}),
    paddingBottom: spacing.xl * 3,
  },

  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.md,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 3,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    ...typography.subheading,
    color: colors.text,
    marginTop: spacing.lg,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 25,
  },
  emptyButtonText: {
    ...typography.label,
    color: '#FFF',
    fontWeight: '600',
  },

});