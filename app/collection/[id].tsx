import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { getCollection, getPostsByIds, toggleLikeCollection } from '@/lib/social';
import { routes } from '@/lib/routes';
import type { Collection, Post } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const GRID_SPACING = 2;
const COLUMN_COUNT = 3;
const IMAGE_SIZE = (width - GRID_SPACING * (COLUMN_COUNT - 1)) / COLUMN_COUNT;

export default function CollectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [collection, setCollection] = useState<Collection | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  async function loadData() {
    if (!id) return;
    const col = await getCollection(id);
    setCollection(col);
    if (col && col.postIds.length > 0) {
      const loaded = await getPostsByIds(col.postIds);
      setPosts(loaded);
    }
    setIsLiked(col?.likedBy?.includes(user?.uid || '') || false);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, [id]);

  async function handleRefresh() {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  async function handleLike() {
    if (!user || !collection) return;
    setIsLiked(!isLiked);
    try {
      await toggleLikeCollection(collection.id, user.uid);
    } catch {
      setIsLiked(isLiked);
    }
  }

  const rows = useMemo(() => {
    const result: Post[][] = [];
    for (let i = 0; i < posts.length; i += COLUMN_COUNT) {
      result.push(posts.slice(i, i + COLUMN_COUNT));
    }
    return result;
  }, [posts]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!collection) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.loadingContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyText}>Collection not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
        </View>

        {/* Cover image */}
        {collection.coverImage && (
          <Image source={{ uri: collection.coverImage }} style={styles.cover} resizeMode="cover" />
        )}

        {/* Collection info */}
        <View style={styles.infoSection}>
          <Text style={styles.title}>{collection.title}</Text>
          {collection.description ? (
            <Text style={styles.description}>{collection.description}</Text>
          ) : null}

          {/* Meta row */}
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="images-outline" size={16} color={colors.textMuted} />
              <Text style={styles.metaText}>
                {collection.postCount} {collection.postCount === 1 ? 'post' : 'posts'}
              </Text>
            </View>
            <Pressable style={styles.metaItem} onPress={handleLike}>
              <Ionicons
                name={isLiked ? 'heart' : 'heart-outline'}
                size={16}
                color={isLiked ? colors.accent : colors.textMuted}
              />
              <Text style={[styles.metaText, isLiked && { color: colors.accent }]}>
                {collection.likesCount + (isLiked && !collection.likedBy.includes(user?.uid || '') ? 1 : 0)}
              </Text>
            </Pressable>
            <View style={styles.metaItem}>
              <Ionicons
                name={collection.visibility === 'public' ? 'globe-outline' : 'lock-closed-outline'}
                size={16}
                color={colors.textMuted}
              />
              <Text style={styles.metaText}>{collection.visibility}</Text>
            </View>
          </View>
        </View>

        {/* Post grid */}
        {posts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="images-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>This collection is empty</Text>
            <Text style={styles.emptySubtext}>
              Posts added to this collection will appear here
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {rows.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((post) => (
                  <Pressable
                    key={post.id}
                    style={styles.gridCell}
                    onPress={() => router.push(`/post/${post.id}` as any)}
                  >
                    {post.images && post.images.length > 0 ? (
                      <Image
                        source={{ uri: post.images[0] }}
                        style={styles.gridImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={[styles.gridImage, styles.gridPlaceholder]}>
                        <Ionicons name="image-outline" size={20} color={colors.textMuted} />
                      </View>
                    )}
                    {post.images && post.images.length > 1 && (
                      <View style={styles.multiIndicator}>
                        <Ionicons name="copy-outline" size={12} color="#FFF" />
                      </View>
                    )}
                    <View style={styles.statsOverlay}>
                      <Ionicons name="heart" size={12} color="#FFF" />
                      <Text style={styles.statsText}>{post.likesCount || 0}</Text>
                    </View>
                  </Pressable>
                ))}
                {row.length < COLUMN_COUNT &&
                  Array.from({ length: COLUMN_COUNT - row.length }).map((_, i) => (
                    <View key={`empty-${i}`} style={styles.gridCell} />
                  ))}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    padding: spacing.xs,
  },
  cover: {
    width: '100%',
    height: 200,
  },
  infoSection: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  grid: {
    paddingHorizontal: GRID_SPACING / 2,
    paddingTop: spacing.md,
  },
  gridRow: {
    flexDirection: 'row',
    marginBottom: GRID_SPACING,
  },
  gridCell: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    marginHorizontal: GRID_SPACING / 2,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  multiIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 8,
    padding: 2,
  },
  statsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 3,
    padding: spacing.xs,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  statsText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 3,
    gap: spacing.sm,
  },
  emptyText: {
    ...typography.subheading,
    color: colors.text,
  },
  emptySubtext: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
