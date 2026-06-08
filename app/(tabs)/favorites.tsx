import { EmptyState } from '@/components/EmptyState';
import { InfoCard } from '@/components/InfoCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, spacing } from '@/constants/theme';
import { useFavorites } from '@/context/FavoritesContext';
import { getContentById } from '@/data/content';
import { routes } from '@/lib/routes';
import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FavoritesScreen() {
  const { favorites, loading, isFavorite, toggleFavorite } = useFavorites();

  const items = favorites
    .map((id) => getContentById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Favorites"
        subtitle="Your saved cameras, lenses, and gear"
      />

      {!loading && items.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="No favorites yet"
          message="Tap the heart on any card to bookmark content for later."
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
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
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  cardWrap: {
    marginBottom: spacing.md,
  },
});
