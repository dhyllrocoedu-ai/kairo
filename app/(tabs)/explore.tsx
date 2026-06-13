import { ScreenHeader } from '@/components/ScreenHeader';
import { SearchInput } from '@/components/SearchInput';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { base64ToImageUri, isBase64Image } from '@/lib/imageUtils';
import { getTrendingPosts, searchPosts, searchUsers } from '@/lib/social';
import type { Post } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const EXPLORE_GRID_SPACING = 2;
const EXPLORE_COLUMN_COUNT = 3;
const EXPLORE_IMAGE_SIZE =
  (width - spacing.md * 2 - EXPLORE_GRID_SPACING * (EXPLORE_COLUMN_COUNT - 1)) /
  EXPLORE_COLUMN_COUNT;

type ExploreTab = 'trending' | 'users';

export default function ExploreScreen() {
  const { firebaseReady } = useAuth();
  const [activeTab, setActiveTab] = useState<ExploreTab>('trending');
  const [trendingPosts, setTrendingPosts] = useState<Post[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Post[]>([]);
  const [userResults, setUserResults] = useState<
    Array<{ uid: string; displayName: string; photoURL?: string; username?: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const insets = useSafeAreaInsets();
  const isAndroid = Platform.OS === 'android';

  // Load trending posts
  useEffect(() => {
    if (!firebaseReady) return;

    const loadTrending = async () => {
      try {
        const posts = await getTrendingPosts(30);
        setTrendingPosts(posts);
      } catch (error) {
        console.error('Error loading trending:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTrending();
  }, [firebaseReady]);

  // Search
  const handleSearch = useCallback(
    async (query: string) => {
      setSearchQuery(query);

      if (!query.trim() || !firebaseReady) {
        setSearchResults([]);
        setUserResults([]);
        return;
      }

      setSearching(true);
      try {
        if (activeTab === 'trending') {
          const posts = await searchPosts(query);
          setSearchResults(posts);
        } else {
          const users = await searchUsers(query);
          setUserResults(users);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setSearching(false);
      }
    },
    [firebaseReady, activeTab]
  );

  const displayPosts = searchQuery.trim() ? searchResults : trendingPosts;

  // Group posts into rows
  const postRows = [];
  for (let i = 0; i < displayPosts.length; i += EXPLORE_COLUMN_COUNT) {
    postRows.push(displayPosts.slice(i, i + EXPLORE_COLUMN_COUNT));
  }

  // Calculate bottom padding for Android navigation bar
  const bottomPadding = isAndroid ? Math.max(insets.bottom + spacing.xl, spacing.xl * 3) : spacing.xl * 3;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Explore" subtitle="Discover trending content" />

      {/* Search */}
      <View style={styles.searchContainer}>
        <SearchInput
          value={searchQuery}
          onChangeText={handleSearch}
          placeholder={activeTab === 'trending' ? 'Search posts...' : 'Search users...'}
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        <Pressable
          style={[styles.tab, activeTab === 'trending' && styles.tabActive]}
          onPress={() => {
            setActiveTab('trending');
            setSearchQuery('');
            setUserResults([]);
          }}
        >
          <Ionicons
            name="flame"
            size={18}
            color={activeTab === 'trending' ? colors.primary : colors.textMuted}
          />
          <Text
            style={[styles.tabText, activeTab === 'trending' && styles.tabTextActive]}
          >
            Trending
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, activeTab === 'users' && styles.tabActive]}
          onPress={() => {
            setActiveTab('users');
            setSearchQuery('');
            setSearchResults([]);
          }}
        >
          <Ionicons
            name="people"
            size={18}
            color={activeTab === 'users' ? colors.primary : colors.textMuted}
          />
          <Text style={[styles.tabText, activeTab === 'users' && styles.tabTextActive]}>
            Users
          </Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : activeTab === 'trending' ? (
          <>
            {/* Trending Posts Grid */}
            {displayPosts.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={64} color={colors.textMuted} />
                <Text style={styles.emptyText}>
                  {searchQuery ? 'No results found' : 'No trending posts yet'}
                </Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {postRows.map((row, rowIndex) => (
                  <View key={rowIndex} style={styles.row}>
                    {row.map((post) => (
                      <Pressable
                        key={post.id}
                        style={styles.cell}
                        onPress={() => router.push(`/post/${post.id}` as any)}
                      >
                        {post.images && post.images.length > 0 ? (
                          <Image
                            source={{ uri: isBase64Image(post.images[0]) ? base64ToImageUri(post.images[0]) : post.images[0] }}
                            style={styles.image}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={[styles.image, styles.imagePlaceholder]}>
                            <Ionicons
                              name="image-outline"
                              size={24}
                              color={colors.textMuted}
                            />
                          </View>
                        )}

                        {/* Overlay with stats */}
                        <View style={styles.overlay}>
                          <View style={styles.overlayStat}>
                            <Ionicons name="heart" size={12} color="#FFF" />
                            <Text style={styles.overlayStatText}>{post.likesCount || 0}</Text>
                          </View>
                          <View style={styles.overlayStat}>
                            <Ionicons name="chatbubble" size={12} color="#FFF" />
                            <Text style={styles.overlayStatText}>
                              {post.commentsCount || 0}
                            </Text>
                          </View>
                        </View>
                      </Pressable>
                    ))}

                    {/* Fill empty cells */}
                    {row.length < EXPLORE_COLUMN_COUNT &&
                      Array.from({ length: EXPLORE_COLUMN_COUNT - row.length }).map(
                        (_, i) => <View key={`empty-${i}`} style={styles.cell} />
                      )}
                  </View>
                ))}
              </View>
            )}
          </>
        ) : (
          <>
            {/* Users List */}
            {userResults.length === 0 && searchQuery ? (
              <View style={styles.emptyState}>
                <Ionicons name="person-outline" size={64} color={colors.textMuted} />
                <Text style={styles.emptyText}>No users found</Text>
              </View>
            ) : searchQuery ? (
              <View style={styles.usersList}>
                {userResults.map((u) => (
                  <Pressable
                    key={u.uid}
                    style={styles.userRow}
                    onPress={() => router.push(`/profile/${u.uid}` as any)}
                  >
                    {u.photoURL ? (
                      <Image source={{ uri: u.photoURL }} style={styles.userAvatar} />
                    ) : (
                      <View style={styles.userAvatar}>
                        <Ionicons name="person" size={20} color={colors.textSecondary} />
                      </View>
                    )}
                    <View style={styles.userInfo}>
                      <Text style={styles.userName}>{u.displayName}</Text>
                      {u.username && (
                        <Text style={styles.userUsername}>@{u.username}</Text>
                      )}
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                  </Pressable>
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="search" size={64} color={colors.textMuted} />
                <Text style={styles.emptyText}>Search for users</Text>
                <Text style={styles.emptySubtext}>
                  Find people by name or username
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scrollContent: {
    paddingBottom: spacing.xl * 3,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 3,
  },

  // Search
  searchContainer: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
  },

  // Tabs
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  tabText: {
    ...typography.label,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primary,
  },

  // Grid
  grid: {
    paddingHorizontal: spacing.md - EXPLORE_GRID_SPACING / 2,
  },
  row: {
    flexDirection: 'row',
    marginBottom: EXPLORE_GRID_SPACING,
  },
  cell: {
    width: EXPLORE_IMAGE_SIZE,
    height: EXPLORE_IMAGE_SIZE,
    marginHorizontal: EXPLORE_GRID_SPACING / 2,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.xs,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  overlayStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  overlayStatText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },

  // Users List
  usersList: {
    paddingHorizontal: spacing.md,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  userInfo: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  userName: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  userUsername: {
    ...typography.caption,
    color: colors.textMuted,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 3,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.md,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});