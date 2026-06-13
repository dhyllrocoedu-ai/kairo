import { colors, radius, spacing, typography } from '@/constants/theme';
import type { Collection } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

type CollectionCardProps = {
  collection: Collection;
  onPress?: () => void;
  onLike?: () => void;
  isLiked?: boolean;
  showActions?: boolean;
};

export function CollectionCard({
  collection,
  onPress,
  onLike,
  isLiked = false,
  showActions = true,
}: CollectionCardProps) {
  const visibilityIcon =
    collection.visibility === 'public'
      ? 'earth'
      : collection.visibility === 'unlisted'
      ? 'link'
      : 'lock-closed';

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {/* Cover Image */}
      <View style={styles.coverContainer}>
        {collection.coverImage ? (
          <Image source={{ uri: collection.coverImage }} style={styles.cover} />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder]}>
            <Ionicons name="images-outline" size={32} color={colors.textMuted} />
          </View>
        )}

        {/* Post Count Badge */}
        <View style={styles.postCountBadge}>
          <Ionicons name="images" size={12} color="#FFF" />
          <Text style={styles.postCountText}>{collection.postCount}</Text>
        </View>

        {/* Visibility Badge */}
        <View style={styles.visibilityBadge}>
          <Ionicons name={visibilityIcon} size={12} color="#FFF" />
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {collection.title}
        </Text>
        {collection.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {collection.description}
          </Text>
        ) : null}

        {/* Footer */}
        <View style={styles.footer}>
          {collection.tags.length > 0 && (
            <View style={styles.tags}>
              {collection.tags.slice(0, 2).map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>#{tag}</Text>
                </View>
              ))}
            </View>
          )}

          {showActions && (
            <View style={styles.actions}>
              <Pressable
                style={[styles.likeButton, isLiked && styles.likeButtonActive]}
                onPress={onLike}
              >
                <Ionicons
                  name={isLiked ? 'heart' : 'heart-outline'}
                  size={16}
                  color={isLiked ? colors.primary : colors.textMuted}
                />
                <Text style={[styles.likeCount, isLiked && styles.likeCountActive]}>
                  {collection.likesCount || 0}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  coverContainer: {
    position: 'relative',
    height: 160,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postCountBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  postCountText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  visibilityBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: radius.full,
    padding: 4,
  },
  content: {
    padding: spacing.md,
  },
  title: {
    ...typography.subheading,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tags: {
    flexDirection: 'row',
    gap: spacing.xs,
    flex: 1,
  },
  tag: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  tagText: {
    ...typography.caption,
    color: colors.accent,
    fontSize: 11,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: spacing.xs,
  },
  likeButtonActive: {
    opacity: 1,
  },
  likeCount: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 12,
  },
  likeCountActive: {
    color: colors.primary,
  },
});