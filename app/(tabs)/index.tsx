import { CommentsSheet } from '@/components/CommentsSheet';
import { FeedCard } from '@/components/FeedCard';
import { HorizontalCardRow } from '@/components/HorizontalCardRow';
import { QuickExploreCard } from '@/components/QuickExploreCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { TriviaCard } from '@/components/TriviaCard';
import { colors, layout, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import {
  getExploreStats,
  getItemsForHomeSection,
  getRandomTrivia,
  getTotalContentCount,
  homeSections,
} from '@/data/content';
import { routes } from '@/lib/routes';
import { subscribeToBlockedUsers, subscribeToFeed } from '@/lib/social';
import type { ContentType } from '@/types';
import type { Post, PostCategory } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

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

export default function HomeScreen() {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [refreshing, setRefreshing] = useState(false);
  const [dailyTrivia, setDailyTrivia] = useState(getRandomTrivia);
  const exploreStats = useMemo(() => getExploreStats(), []);
  const totalCount = getTotalContentCount();
  const insets = useSafeAreaInsets();
  const isAndroid = Platform.OS === 'android';

  // Feed state
  const [posts, setPosts] = useState<Post[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<PostCategory | 'all'>('all');
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [commentsPost, setCommentsPost] = useState<Post | null>(null);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setDailyTrivia(getRandomTrivia());
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Reload feed
    loadFeed();
    setTimeout(() => setRefreshing(false), 600);
  }, [selectedCategory]);

  const blockedUsersRef = useRef(blockedUsers);
  blockedUsersRef.current = blockedUsers;

  const loadFeed = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }

    setFeedLoading(true);

    const unsub = subscribeToFeed(
      {
        category: selectedCategory === 'all' ? undefined : selectedCategory,
        sortBy: 'newest',
        limit: 20,
      },
      (fetchedPosts) => {
        setPosts(fetchedPosts);
        setFeedLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Feed error:', error);
        setFeedLoading(false);
        setRefreshing(false);
      },
      blockedUsersRef.current,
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

  useEffect(() => {
    if (!user?.uid) return;
    const unsub = subscribeToBlockedUsers(user.uid, setBlockedUsers);
    return unsub;
  }, [user?.uid]);

  function navigateToBrowse(type: ContentType) {
    router.push({ pathname: '/(tabs)/browse', params: { type } } as never);
  }

  function openDetail(id: string) {
    router.push(routes.detail(id));
  }

  function toggleFav(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleFavorite(id);
  }

  function handleOpenComments(post: Post) {
    setCommentsPostId(post.id);
    setCommentsPost(post);
  }

  function handleCloseComments() {
    setCommentsPostId(null);
    setCommentsPost(null);
  }

  async function handleSharePost(post: Post) {
    try {
      const shareMessage = `Check out this post by ${post.authorName}${post.caption ? `: ${post.caption}` : ''}`;
      await Share.share({ message: shareMessage });
    } catch (error) {
      console.error('Share error:', error);
    }
  }

  // Render the Home content as the list header
  function renderHomeHeader() {
    return (
      <View>
        <Text style={styles.catalogBadge}>
          {totalCount} items in catalog — pull down to refresh
        </Text>

        <SectionHeader title="Quick explore" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.exploreRow}
          nestedScrollEnabled
        >
          {exploreStats.map((stat) => (
            <QuickExploreCard
              key={stat.id}
              label={stat.label}
              icon={stat.icon}
              count={stat.count}
              onPress={() => navigateToBrowse(stat.type)}
            />
          ))}
        </ScrollView>

        {dailyTrivia ? (
          <>
            <SectionHeader title="Daily trivia" />
            <View style={styles.triviaWrap}>
              <TriviaCard
                trivia={dailyTrivia.trivia}
                onReveal={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
              />
            </View>
          </>
        ) : null}

        {homeSections.map((section) => {
          const limit = section.id === 'featured' ? 4 : 3;
          const items = getItemsForHomeSection(section, limit);
          if (!items.length) return null;

          const isFeatured = section.id === 'featured';

          return (
            <View key={section.id}>
              <SectionHeader
                title={section.title}
                onSeeAll={() =>
                  router.push(
                    section.type
                      ? ({ pathname: '/(tabs)/browse', params: { type: section.type } } as never)
                      : ({ pathname: '/(tabs)/browse' } as never),
                  )
                }
              />
              <HorizontalCardRow
                items={items}
                cardWidth={isFeatured ? 280 : 200}
                compact={!isFeatured}
                onPressItem={openDetail}
                isFavorite={isFavorite}
                onToggleFavorite={toggleFav}
              />
            </View>
          );
        })}

        {/* Community Feed Section */}
        <View style={styles.feedDivider}>
          <View style={styles.feedDividerLine} />
          <Text style={styles.feedDividerText}>Community Feed</Text>
          <View style={styles.feedDividerLine} />
        </View>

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

  function renderEmptyFeed() {
    if (feedLoading) return null;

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

  // Calculate bottom padding for Android navigation bar
  const bottomPadding = isAndroid ? Math.max(insets.bottom + spacing.xl, spacing.xl * 4) : spacing.xl * 4;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.container}>
        {/* Top Header */}
        <ScreenHeader
          title="Kairo"
          subtitle="Explore cameras, lenses, and creative gear worldwide"
          rightAction={
            <Pressable
              style={styles.topBarButton}
              onPress={() => router.push('/post/new' as any)}
            >
              <Ionicons name="add-circle" size={28} color={colors.primary} />
            </Pressable>
          }
        />

        {/* Main Content - FlatList with Home content as header and posts as data */}
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHomeHeader}
          renderItem={({ item }) => (
            <FeedCard
              post={item}
              onOpenComments={() => handleOpenComments(item)}
              onOpenFullscreen={() => {
                router.push(`/post/${item.id}` as any);
              }}
              onAuthorPress={() => {
                router.push(`/profile/${item.authorUid}` as any);
              }}
              onShare={() => handleSharePost(item)}
            />
          )}
          ListEmptyComponent={renderEmptyFeed}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomPadding }]}
        />

        {/* Comments Sheet */}
        {commentsPostId && commentsPost && (
          <CommentsSheet
            postId={commentsPostId}
            postAuthorUid={commentsPost.authorUid}
            visible={true}
            onClose={handleCloseComments}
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
  listContent: {
    ...(Platform.OS === 'web'
      ? { maxWidth: layout.maxContentWidth, width: '100%', alignSelf: 'center' }
      : {}),
    paddingBottom: spacing.xl * 4,
  },
  catalogBadge: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  exploreRow: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  triviaWrap: { paddingHorizontal: spacing.md },

  // Feed Divider
  feedDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  feedDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  feedDividerText: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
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