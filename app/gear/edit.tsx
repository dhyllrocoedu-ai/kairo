import { CategoryChip } from '@/components/CategoryChip';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SearchInput } from '@/components/SearchInput';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { browseCategories, searchContent } from '@/data/content';
import { subscribeToGearProfile, addGearItem, removeGearItem, updateGearProfile } from '@/lib/social';
import type { ContentItem, ContentType } from '@/types';
import type { GearItem, GearProfile } from '@/types/social';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const EXPERIENCE_LEVELS = [
  { value: 'beginner' as const, label: 'Beginner' },
  { value: 'intermediate' as const, label: 'Intermediate' },
  { value: 'advanced' as const, label: 'Advanced' },
  { value: 'professional' as const, label: 'Professional' },
];

const TYPE_FILTERS: { label: string; value: ContentType | undefined }[] = [
  { label: 'All', value: undefined },
  { label: 'Cameras', value: 'camera' },
  { label: 'Lenses', value: 'lens' },
  { label: 'Lighting', value: 'lighting' },
  { label: 'Accessories', value: 'accessory' },
];

function generateItemId(): string {
  return `gear_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function GearEditScreen() {
  const { user } = useAuth();

  const [gearProfile, setGearProfile] = useState<GearProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'list' | 'add'>('list');
  const [experienceLevel, setExperienceLevel] = useState<string>('');
  const [shootingStyle, setShootingStyle] = useState('');

  // Add gear state
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<ContentType | undefined>(undefined);
  const [searchResults, setSearchResults] = useState<ContentItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setLoading(true);
      const unsub = subscribeToGearProfile(user.uid, (profile) => {
        setGearProfile(profile);
        setExperienceLevel(profile?.experienceLevel || '');
        setShootingStyle(profile?.shootingStyle || '');
        setLoading(false);
      });
      return () => unsub();
    }, [user]),
  );

  function handleSearch(query: string) {
    setSearchQuery(query);
    const results = searchContent(query, typeFilter);
    setSearchResults(results);
  }

  function handleTypeFilter(value: ContentType | undefined) {
    setTypeFilter(value);
    const results = searchContent(searchQuery, value);
    setSearchResults(results);
  }

  async function handleAddItem(item: ContentItem) {
    if (!user) return;
    const newItem: GearItem = {
      id: generateItemId(),
      contentItemId: item.id,
      category: item.type === 'camera' ? 'camera' : item.type === 'lens' ? 'lens' : item.type === 'lighting' ? 'lighting' : 'accessory',
      brand: item.brand,
      model: item.title,
      isPrimary: false,
      imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : undefined,
    };
    try {
      await addGearItem(user.uid, newItem);
      Alert.alert('Added', `${item.title} added to your gear.`);
      setActiveView('list');
    } catch {
      Alert.alert('Error', 'Failed to add gear.');
    }
  }

  async function handleRemoveItem(itemId: string) {
    if (!user) return;
    Alert.alert('Remove Gear', 'Remove this item from your gear list?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeGearItem(user.uid, itemId);
          } catch {
            Alert.alert('Error', 'Failed to remove gear.');
          }
        },
      },
    ]);
  }

  async function handleSaveExperience(level: string) {
    if (!user) return;
    setExperienceLevel(level);
    try {
      await updateGearProfile(user.uid, { experienceLevel: level as GearProfile['experienceLevel'] });
    } catch {
      setExperienceLevel(gearProfile?.experienceLevel || '');
    }
  }

  async function handleSaveShootingStyle() {
    if (!user) return;
    try {
      await updateGearProfile(user.uid, { shootingStyle });
    } catch {
      setShootingStyle(gearProfile?.shootingStyle || '');
    }
  }

  const gearItems = gearProfile?.items || [];

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScreenHeader title="My Gear" showBack />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader
        title={activeView === 'list' ? 'My Gear' : 'Add Gear'}
        showBack
      />

      {activeView === 'list' ? (
        <FlatList
          data={gearItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View>
              {/* Experience level picker */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Experience Level</Text>
                <View style={styles.levelRow}>
                  {EXPERIENCE_LEVELS.map((level) => (
                    <Pressable
                      key={level.value}
                      style={[
                        styles.levelChip,
                        experienceLevel === level.value && styles.levelChipActive,
                      ]}
                      onPress={() => handleSaveExperience(level.value)}
                    >
                      <Text
                        style={[
                          styles.levelChipText,
                          experienceLevel === level.value && styles.levelChipTextActive,
                        ]}
                      >
                        {level.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Shooting style */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Shooting Style</Text>
                <TextInput
                  style={styles.input}
                  value={shootingStyle}
                  onChangeText={setShootingStyle}
                  onBlur={handleSaveShootingStyle}
                  placeholder="e.g. Street, Landscape, Portrait"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              {gearItems.length > 0 && (
                <Text style={styles.sectionLabel}>Your Gear ({gearItems.length})</Text>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.gearItemRow}>
              <View style={styles.gearItemInfo}>
                {item.imageUrl ? (
                  <Image source={{ uri: item.imageUrl }} style={styles.gearItemImage} />
                ) : (
                  <View style={styles.gearItemIcon}>
                    <Ionicons name="camera-outline" size={24} color={colors.primary} />
                  </View>
                )}
                <View style={styles.gearItemText}>
                  <Text style={styles.gearItemName} numberOfLines={1}>
                    {item.customName || item.model || item.brand || 'Unknown Gear'}
                  </Text>
                  {item.brand && item.model && (
                    <Text style={styles.gearItemDetail} numberOfLines={1}>
                      {item.brand} {item.model}
                    </Text>
                  )}
                  <View style={styles.gearItemMeta}>
                    <View style={styles.categoryTag}>
                      <Text style={styles.categoryTagText}>{item.category}</Text>
                    </View>
                    {item.isPrimary && <Text style={styles.primaryTag}>Primary</Text>}
                  </View>
                </View>
              </View>
              <Pressable
                style={styles.removeButton}
                onPress={() => handleRemoveItem(item.id)}
              >
                <Ionicons name="close-circle" size={22} color={colors.textMuted} />
              </Pressable>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="camera-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No gear listed</Text>
              <Text style={styles.emptySubtext}>
                Add cameras, lenses, and accessories to your profile
              </Text>
            </View>
          }
          ListFooterComponent={
            <Pressable
              style={styles.addGearButton}
              onPress={() => setActiveView('add')}
            >
              <Ionicons name="add-circle-outline" size={20} color={colors.accent} />
              <Text style={styles.addGearButtonText}>Add Gear from Database</Text>
            </Pressable>
          }
        />
      ) : (
        /* Add Gear view */
        <View style={styles.addView}>
          <SearchInput
            value={searchQuery}
            onChangeText={handleSearch}
            placeholder="Search cameras, lenses..."
          />

          {/* Type filters */}
          <FlatList
            horizontal
            data={TYPE_FILTERS}
            keyExtractor={(item) => item.label}
            contentContainerStyle={styles.typeFilterRow}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <Pressable
                style={[
                  styles.typeFilterChip,
                  typeFilter === item.value && styles.typeFilterChipActive,
                ]}
                onPress={() => handleTypeFilter(item.value)}
              >
                <Text
                  style={[
                    styles.typeFilterText,
                    typeFilter === item.value && styles.typeFilterTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            )}
          />

          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.searchResults}
            renderItem={({ item }) => (
              <Pressable
                style={styles.searchResultItem}
                onPress={() => handleAddItem(item)}
              >
                {typeof item.imageUrl === 'string' && (
                  <Image source={{ uri: item.imageUrl }} style={styles.searchResultImage} />
                )}
                <View style={styles.searchResultInfo}>
                  <Text style={styles.searchResultTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.searchResultSubtitle} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                  <View style={styles.searchResultMeta}>
                    <View style={styles.categoryTag}>
                      <Text style={styles.categoryTagText}>{item.type}</Text>
                    </View>
                    {item.brand && (
                      <Text style={styles.searchResultBrand}>{item.brand}</Text>
                    )}
                  </View>
                </View>
                <Ionicons name="add-circle" size={24} color={colors.primary} />
              </Pressable>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={48} color={colors.textMuted} />
                <Text style={styles.emptyText}>
                  {searchQuery ? 'No items found' : 'Search for gear to add'}
                </Text>
              </View>
            }
          />
        </View>
      )}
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
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
  },
  levelRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  levelChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  levelChipActive: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  levelChipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  levelChipTextActive: {
    color: colors.primary,
  },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    ...typography.body,
  },
  gearItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  gearItemInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  gearItemImage: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
  },
  gearItemIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearItemText: {
    flex: 1,
  },
  gearItemName: {
    ...typography.subheading,
    color: colors.text,
    fontSize: 14,
  },
  gearItemDetail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  gearItemMeta: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  categoryTag: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  categoryTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  primaryTag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
  },
  removeButton: {
    padding: spacing.xs,
    marginLeft: spacing.sm,
  },
  addGearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderStyle: 'dashed',
  },
  addGearButtonText: {
    ...typography.subheading,
    color: colors.accent,
    fontSize: 14,
  },
  addView: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  typeFilterRow: {
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  typeFilterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
  },
  typeFilterChipActive: {
    backgroundColor: colors.primary + '20',
  },
  typeFilterText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  typeFilterTextActive: {
    color: colors.primary,
  },
  searchResults: {
    paddingBottom: spacing.xl * 3,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  searchResultImage: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
  },
  searchResultInfo: {
    flex: 1,
  },
  searchResultTitle: {
    ...typography.subheading,
    color: colors.text,
    fontSize: 14,
  },
  searchResultSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  searchResultMeta: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  searchResultBrand: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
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
    textAlign: 'center',
  },
});
