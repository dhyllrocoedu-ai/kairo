import { colors, spacing } from '@/constants/theme';
import { base64ToImageUri, isBase64Image } from '@/lib/imageUtils';
import type { Post } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Dimensions, Image, Pressable, StyleSheet, View } from 'react-native';

const { width } = Dimensions.get('window');
const GRID_SPACING = 2;
const COLUMN_COUNT = 3;
const IMAGE_SIZE = (width - GRID_SPACING * (COLUMN_COUNT - 1)) / COLUMN_COUNT;

interface ProfilePostGridProps {
  posts: Post[];
  userId?: string;
}

export function ProfilePostGrid({ posts, userId }: ProfilePostGridProps) {
  // Group posts into rows of 3
  const rows = useMemo(() => {
    const result: Post[][] = [];
    for (let i = 0; i < posts.length; i += COLUMN_COUNT) {
      result.push(posts.slice(i, i + COLUMN_COUNT));
    }
    return result;
  }, [posts]);

  if (posts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="camera-outline" size={64} color={colors.textMuted} />
        <Text style={styles.emptyText}>No posts yet</Text>
        <Text style={styles.emptySubtext}>Share your first photo!</Text>
      </View>
    );
  }

  return (
    <View style={styles.grid}>
      {rows.map((row, rowIndex) => (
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
                  <Ionicons name="image-outline" size={24} color={colors.textMuted} />
                </View>
              )}

              {/* Multiple images indicator */}
              {post.images && post.images.length > 1 && (
                <View style={styles.multiImageIndicator}>
                  <Ionicons name="copy-outline" size={14} color="#FFF" />
                </View>
              )}

              {/* Stats overlay on press */}
              <View style={styles.statsOverlay}>
                <View style={styles.statItem}>
                  <Ionicons name="heart" size={14} color="#FFF" />
                  <Text style={styles.statText}>{post.likesCount || 0}</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="chatbubble" size={14} color="#FFF" />
                  <Text style={styles.statText}>{post.commentsCount || 0}</Text>
                </View>
              </View>
            </Pressable>
          ))}

          {/* Fill empty cells in the last row */}
          {row.length < COLUMN_COUNT &&
            Array.from({ length: COLUMN_COUNT - row.length }).map((_, i) => (
              <View key={`empty-${i}`} style={styles.cell} />
            ))}
        </View>
      ))}
    </View>
  );
}

import { Text } from 'react-native';

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: GRID_SPACING / 2,
  },
  row: {
    flexDirection: 'row',
    marginBottom: GRID_SPACING,
  },
  cell: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    marginHorizontal: GRID_SPACING / 2,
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
  multiImageIndicator: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    padding: 3,
  },
  statsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xs,
    backgroundColor: 'rgba(0,0,0,0.4)',
    opacity: 0,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  statText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },

  // Empty State
  emptyContainer: {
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