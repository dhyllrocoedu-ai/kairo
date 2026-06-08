import { FeedCard } from '@/components/FeedCard';
import { SearchInput } from '@/components/SearchInput';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { searchContent } from '@/data/content';
import { getTrendingPosts, searchPosts, searchUsers } from '@/lib/social';
import type { ContentItem } from '@/types';
import type { Post } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type SearchResult = {
  type: 'user' | 'post' | 'gear';
  data: any;
};

type TabType = 'all' | 'users' | 'posts' | 'gear' | 'trending';

export default function SearchScreen() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [trendingPosts, setTrendingPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Load trending posts on mount
  useEffect(() => {
    loadTrending();
  }, []);

  async function loadTrending() {
    try {
      const posts = await getTrendingPosts(20);
      setTrendingPosts(posts);
    } catch (error) {
      console.error('Failed to load trending posts:', error);
    }
  }

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }

    const timer = setTimeout(() => {
      performSearch(query.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [query, activeTab]);

  async function performSearch(searchTerm: string) {
    setLoading(true);
    setSearched(true);

    try {
      const allResults: SearchResult[] = [];

      // Search users
      if (activeTab === 'all' || activeTab === 'users') {
        const users = await searchUsers(searchTerm);
        users.forEach((u) => {
          allResults.push({ type: 'user', data: u });
        });
      }

      // Search posts
      if (activeTab === 'all' || activeTab === 'posts') {
        const posts = await searchPosts(searchTerm);
        posts.forEach((p) => {
          allResults.push({ type: 'post', data: p });
        });
      }

      // Search gear (local data)
      if (activeTab === 'all' || activeTab === 'gear') {
        const gear = searchContent(searchTerm);
        gear.forEach((g) => {
          allResults.push({ type: 'gear', data: g });
        });
      }

      setResults(allResults);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  }

  function renderUserItem(item: any) {
    return (
      <Pressable
        style={styles.userItem}
        onPress={() => router.push(`/profile/${item.uid}` as any)}
      >
        <View style={styles.userAvatar}>
          {item.photoURL ? (
            <Image source={{ uri: item.photoURL }} style={styles.userAvatarImage} />
          ) : (
            <Ionicons name="person" size={24} color={colors.textMuted} />
          )}
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.displayName}</Text>
          {item.username && <Text style={styles.userHandle}>@{item.username}</Text>}
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>
    );
  }

  function renderGearItem(item: ContentItem) {
    return (
      <Pressable
        style={styles.gearItem}
        onPress={() => router.push(`/detail/${item.id}` as any)}
      >
        <View style={styles.gearImageContainer}>
          {typeof item.imageUrl === 'string' ? (
            <Image source={{ uri: item.imageUrl }} style={styles.gearImage} />
          ) : (
            <View style={[styles.gearImage, styles.gearPlaceholder]}>
              <Ionicons name="camera" size={24} color={colors.textMuted} />
            </View>
          )}
        </View>
        <View style={styles.gearInfo}>
          <Text style={styles.gearTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.gearSubtitle} numberOfLines={1}>{item.subtitle}</Text>
          <View style={styles.gearTags}>
            <Text style={styles.gearType}>{item.type}</Text>
            {item.brand && <Text style={styles.gearBrand}>{item.brand}</Text>}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>
    );
  }

  function renderResultItem({ item }: { item: SearchResult }) {
    switch (item.type) {
      case 'user':
        return renderUserItem(item.data);
      case 'post':
        return (
          <View style={styles.postItem}>
            <FeedCard
              post={item.data}
              onOpenComments={() => router.push(`/post/${item.data.id}` as any)}
              onAuthorPress={() => router.push(`/profile/${item.data.authorUid}` as any)}
            />
          </View>
        );
      case 'gear':
        return renderGearItem(item.data);
      default:
        return null;
    }
  }

  function renderTrendingItem({ item }: { item: Post }) {
    return (
      <View style={styles.postItem}>
        <FeedCard
          post={item}
          onOpenComments={() => router.push(`/post/${item.id}` as any)}
          onAuthorPress={() => router.push(`/profile/${item.authorUid}` as any)}
        />
      </View>
    );
  }

  const tabs: { key: TabType; label: string; icon: string }[] = [
    { key: 'all', label: 'All', icon: 'grid' },
    { key: 'users', label: 'Users', icon: 'people' },
    { key: 'posts', label: 'Posts', icon: 'images' },
    { key: 'gear', label: 'Gear', icon: 'camera' },
    { key: 'trending', label: 'Trending', icon: 'trending-up' },
  ];

  const showTrending = !query.trim() && activeTab === 'trending';
  const showEmptyState = searched && !loading && results.length === 0;
  const showInitial = !query.trim() && activeTab === 'all';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Discover</Text>
          <SearchInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search users, posts, gear..."
          />
        </View>

        {/* Tabs */}
        <View style={styles.tabBar}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Ionicons
                name={tab.icon as any}
                size={16}
                color={activeTab === tab.key ? '#FFF' : colors.textSecondary}
              />
              <Text
                style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}
              >
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Content */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : showEmptyState ? (
          <View style={styles.center}>
            <Ionicons name="search" size={64} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No results found</Text>
            <Text style={styles.emptyText}>Try a different search term</Text>
          </View>
        ) : showTrending ? (
          <FlatList
            data={trendingPosts}
            keyExtractor={(item) => item.id}
            renderItem={renderTrendingItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              trendingPosts.length > 0 ? (
                <View style={styles.sectionHeader}>
                  <Ionicons name="flame" size={20} color="#FF6B35" />
                  <Text style={styles.sectionTitle}>Trending Posts</Text>
                </View>
              ) : (
                <View style={styles.center}>
                  <Ionicons name="trending-up" size={64} color={colors.textMuted} />
                  <Text style={styles.emptyTitle}>No trending posts yet</Text>
                  <Text style={styles.emptyText}>Be the first to post!</Text>
                </View>
              )
            }
          />
        ) : query.trim() ? (
          <FlatList
            data={results}
            keyExtractor={(item, index) => `${item.type}-${index}`}
            renderItem={renderResultItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              results.length > 0 ? (
                <Text style={styles.resultCount}>
                  {results.length} result{results.length !== 1 ? 's' : ''}
                </Text>
              ) : null
            }
          />
        ) : showInitial ? (
          <View style={styles.center}>
            <Ionicons name="search-circle" size={80} color={colors.primary + '40'} />
            <Text style={styles.emptyTitle}>Search & Discover</Text>
            <Text style={styles.emptyText}>
              Find photographers, posts, and camera gear
            </Text>
            <View style={styles.quickLinks}>
              <Pressable
                style={styles.quickLink}
                onPress={() => {
                  setQuery('Sony');
                  setActiveTab('gear');
                }}
              >
                <Ionicons name="camera" size={20} color={colors.primary} />
                <Text style={styles.quickLinkText}>Sony Gear</Text>
              </Pressable>
              <Pressable
                style={styles.quickLink}
                onPress={() => {
                  setQuery('Canon');
                  setActiveTab('gear');
                }}
              >
                <Ionicons name="camera" size={20} color={colors.primary} />
                <Text style={styles.quickLinkText}>Canon Gear</Text>
              </Pressable>
              <Pressable
                style={styles.quickLink}
                onPress={() => setActiveTab('trending')}
              >
                <Ionicons name="flame" size={20} color="#FF6B35" />
                <Text style={styles.quickLinkText}>Trending</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },

  // Header
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    ...typography.title,
    fontSize: 24,
    color: colors.text,
    marginBottom: spacing.md,
  },

  // Tabs
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFF',
  },

  // List
  list: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 3,
  },
  resultCount: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },

  // User Item
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  userAvatarImage: {
    width: '100%',
    height: '100%',
  },
  userInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  userName: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  userHandle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },

  // Gear Item
  gearItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gearImageContainer: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  gearImage: {
    width: '100%',
    height: '100%',
  },
  gearPlaceholder: {
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  gearTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  gearSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  gearTags: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: 4,
  },
  gearType: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  gearBrand: {
    ...typography.caption,
    color: colors.textMuted,
  },

  // Post Item
  postItem: {
    marginBottom: spacing.lg,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.text,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Quick Links
  quickLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
    justifyContent: 'center',
  },
  quickLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickLinkText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },

  // Center
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    ...typography.heading,
    fontSize: 20,
    color: colors.text,
    marginTop: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});