import { colors, radius, spacing, typography } from '@/constants/theme';
import type { GearItem } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

type GearItemCardProps = {
  item: GearItem;
  onPress?: () => void;
  onRemove?: () => void;
  showRemove?: boolean;
};

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  camera: 'camera',
  lens: 'aperture',
  lighting: 'flash',
  accessory: 'briefcase',
  software: 'laptop',
};

const CATEGORY_COLORS: Record<string, string> = {
  camera: '#E63946',
  lens: '#F4A261',
  lighting: '#E9C46A',
  accessory: '#2A9D8F',
  software: '#264653',
};

export function GearItemCard({ item, onPress, onRemove, showRemove = false }: GearItemCardProps) {
  const displayName = item.customName || item.model || item.brand || 'Unknown Gear';
  const icon = CATEGORY_ICONS[item.category] || 'cube';
  const categoryColor = CATEGORY_COLORS[item.category] || colors.textMuted;

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {/* Image or Icon */}
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.image} />
      ) : (
        <View style={[styles.iconContainer, { backgroundColor: categoryColor + '20' }]}>
          <Ionicons name={icon} size={28} color={categoryColor} />
        </View>
      )}

      {/* Info */}
      <View style={styles.info}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          {item.isPrimary && (
            <View style={styles.primaryBadge}>
              <Ionicons name="star" size={10} color="#FFF" />
            </View>
          )}
        </View>

        {item.brand && item.model && (
          <Text style={styles.detail}>
            {item.brand} {item.model}
          </Text>
        )}

        <View style={styles.meta}>
          <View style={[styles.categoryTag, { backgroundColor: categoryColor + '20' }]}>
            <Text style={[styles.categoryText, { color: categoryColor }]}>
              {item.category}
            </Text>
          </View>
          {item.acquiredDate && (
            <Text style={styles.acquired}>
              Since {new Date(item.acquiredDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </Text>
          )}
        </View>

        {item.notes && (
          <Text style={styles.notes} numberOfLines={2}>
            {item.notes}
          </Text>
        )}
      </View>

      {/* Remove Button */}
      {showRemove && onRemove && (
        <Pressable style={styles.removeButton} onPress={onRemove}>
          <Ionicons name="close-circle" size={20} color={colors.textMuted} />
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 2,
  },
  name: {
    ...typography.subheading,
    color: colors.text,
    fontSize: 14,
    flex: 1,
  },
  primaryBadge: {
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    padding: 3,
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  categoryTag: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  acquired: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
  },
  notes: {
    ...typography.caption,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  removeButton: {
    padding: spacing.xs,
  },
});