import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { spacing } from '@/constants/theme';
import type { ContentItem } from '@/types';
import { InfoCard } from '@/components/InfoCard';

type HorizontalCardRowProps = {
  items: ContentItem[];
  cardWidth: number;
  compact?: boolean;
  onPressItem: (id: string) => void;
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  style?: ViewStyle;
};

/**
 * Use ScrollView (not FlatList) inside a parent ScrollView so rows render on all platforms.
 */
export function HorizontalCardRow({
  items,
  cardWidth,
  compact,
  onPressItem,
  isFavorite,
  onToggleFavorite,
  style,
}: HorizontalCardRowProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.row, style]}
      nestedScrollEnabled
    >
      {items.map((item) => (
        <View key={item.id} style={{ width: cardWidth }}>
          <InfoCard
            item={item}
            compact={compact}
            onPress={() => onPressItem(item.id)}
            isFavorite={isFavorite(item.id)}
            onToggleFavorite={() => onToggleFavorite(item.id)}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
});
