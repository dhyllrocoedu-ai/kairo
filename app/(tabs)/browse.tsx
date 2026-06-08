import { CategoryChip } from '@/components/CategoryChip';
import { EmptyState } from '@/components/EmptyState';
import { InfoCard } from '@/components/InfoCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, spacing } from '@/constants/theme';
import { useFavorites } from '@/context/FavoritesContext';
import { browseCategories, filterContent } from '@/data/content';
import { routes } from '@/lib/routes';
import type { ContentType } from '@/types';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BrowseScreen() {
  const params = useLocalSearchParams<{ category?: string; type?: string }>();
  const [selectedId, setSelectedId] = useState<string | null>(
    params.category ? `cat-${params.category}` : null,
  );
  const { isFavorite, toggleFavorite } = useFavorites();

  const selected = browseCategories.find((c) => c.id === selectedId);
  const typeParam = params.type as ContentType | undefined;

  const items = useMemo(() => {
    if (!selected) {
      if (typeParam) return filterContent({ type: typeParam });
      return filterContent({});
    }

    if (selected.type === 'region') {
      return filterContent({ brand: selected.filterValue });
    }
    return filterContent({
      type: selected.type as ContentType,
      category: selected.filterValue,
    });
  }, [selected, typeParam]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Browse"
        subtitle="Cameras, lenses, lighting, and accessories"
      />

      <FlatList
        horizontal
        data={browseCategories}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        renderItem={({ item }) => (
          <CategoryChip
            label={item.label}
            icon={item.icon as keyof typeof import('@expo/vector-icons').Ionicons.glyphMap}
            selected={selectedId === item.id}
            onPress={() => setSelectedId(selectedId === item.id ? null : item.id)}
          />
        )}
      />

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.countLabel}>{items.length} items to explore</Text>
        }
        ListEmptyComponent={
          <EmptyState
            icon="filter"
            title="No results"
            message="Try another category or clear the filter."
          />
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <InfoCard
              item={item}
              onPress={() => router.push(routes.detail(item.id))}
              isFavorite={isFavorite(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  chips: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  countLabel: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: spacing.md,
  },
  list: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  cardWrap: {
    marginBottom: spacing.md,
  },
});
