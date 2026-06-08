import { ContentImage, contentImageStyles } from '@/components/ContentImage';
import { colors, radius, shadows, spacing, typography } from '@/constants/theme';
import type { ContentItem } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type InfoCardProps = {
  item: ContentItem;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  compact?: boolean;
};

const typeLabels: Record<ContentItem['type'], string> = {
  camera: 'Camera',
  lens: 'Lens',
  lighting: 'Lighting',
  accessory: 'Accessory',
};

const typeIcons: Record<ContentItem['type'], keyof typeof Ionicons.glyphMap> = {
  camera: 'camera',
  lens: 'aperture',
  lighting: 'flash',
  accessory: 'briefcase',
};

const typeColors: Record<ContentItem['type'], string> = {
  camera: '#E63946',
  lens: '#F4A261',
  lighting: '#E9C46A',
  accessory: '#2A9D8F',
};

export function InfoCard({
  item,
  onPress,
  isFavorite,
  onToggleFavorite,
  compact,
}: InfoCardProps) {
  return (
    <View style={[styles.cardWrapper, shadows.md]}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.card, compact && styles.cardCompact, pressed && styles.pressed]}
      >
      <ContentImage
        uri={item.imageUrl}
        style={[contentImageStyles.fill, styles.image, compact && styles.imageCompact]}
      />
      <LinearGradient colors={['transparent', 'rgba(13,15,18,0.95)']} style={styles.gradient} />
      {onToggleFavorite && (
        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onToggleFavorite();
          }}
          style={styles.favoriteButton}
          hitSlop={8}
        >
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={22}
            color={isFavorite ? colors.primary : colors.text}
          />
        </Pressable>
      )}
      <View style={styles.content}>
        <View style={[styles.badge, { backgroundColor: typeColors[item.type] + 'E6' }]}>
          <Ionicons name={typeIcons[item.type]} size={10} color="#FFF" />
          <Text style={styles.badgeText}>{typeLabels[item.type]}</Text>
        </View>
        <Text style={styles.title} numberOfLines={compact ? 1 : 2}>
          {item.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {item.subtitle}
        </Text>
        {item.tags[0] ? (
          <View style={styles.tagRow}>
            <Text style={styles.tagHint} numberOfLines={1}>
              #{item.tags[0]}
            </Text>
            {item.tags[1] && (
              <Text style={styles.tagHint} numberOfLines={1}>
                #{item.tags[1]}
              </Text>
            )}
          </View>
        ) : null}
      </View>
    </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    borderRadius: radius.lg,
  },
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 220,
  },
  cardCompact: {
    minHeight: 160,
    flex: 1,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    height: '100%',
    backgroundColor: colors.surfaceElevated,
  },
  imageCompact: {
    height: '100%',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.overlay,
    borderRadius: radius.full,
    padding: spacing.sm,
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.md,
    marginTop: 'auto',
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    marginBottom: spacing.xs,
  },
  badgeText: {
    ...typography.label,
    color: '#FFF',
    textTransform: 'uppercase',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    ...typography.subheading,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  tagRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 4,
  },
  tagHint: {
    ...typography.label,
    color: colors.accent,
    opacity: 0.9,
    fontSize: 11,
  },
});
