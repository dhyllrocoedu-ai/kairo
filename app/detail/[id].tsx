import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ContentImage, contentImageStyles } from '@/components/ContentImage';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CollapsibleSection } from '@/components/CollapsibleSection';
import { HorizontalCardRow } from '@/components/HorizontalCardRow';
import { SpecBar } from '@/components/SpecBar';
import { TagChipRow } from '@/components/TagChipRow';
import { TriviaCard } from '@/components/TriviaCard';
import { useFavorites } from '@/context/FavoritesContext';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { getContentById, getRelatedContent } from '@/data/content';
import { getGalleryUrls } from '@/data/itemImages';
import { factKey, galleryKey, specKey } from '@/lib/contentKeys';
import { routes } from '@/lib/routes';

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = id ? getContentById(id) : undefined;
  const { isFavorite, toggleFavorite } = useFavorites();
  const [heroIndex, setHeroIndex] = useState(0);

  const galleryImages = useMemo(() => (item ? getGalleryUrls(item) : []), [item]);

  const related = useMemo(() => (item ? getRelatedContent(item) : []), [item]);

  if (!item) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.errorText}>Content not found.</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.link}>Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const favorited = isFavorite(item.id);

  return (
    <View style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <ContentImage
            uri={galleryImages[heroIndex] ?? item.imageUrl}
            style={styles.heroImage}
          />
          <LinearGradient colors={['transparent', colors.background]} style={styles.heroGradient} />
          <SafeAreaView style={styles.heroActions} edges={['top']}>
            <Pressable onPress={() => router.back()} style={styles.iconButton}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </Pressable>
            <View style={styles.heroRight}>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  toggleFavorite(item.id);
                }}
                style={styles.iconButton}
              >
                <Ionicons
                  name={favorited ? 'heart' : 'heart-outline'}
                  size={24}
                  color={favorited ? colors.primary : colors.text}
                />
              </Pressable>
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
          {item.brand ? <Text style={styles.brand}>{item.brand}</Text> : null}
          <Text style={styles.description}>{item.description}</Text>

          {galleryImages.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbs}>
              {galleryImages.map((uri, index) => (
                <Pressable
                  key={galleryKey(item.id, index)}
                  onPress={() => {
                    setHeroIndex(index);
                    Haptics.selectionAsync();
                  }}
                >
                  <ContentImage
                    uri={uri}
                    style={[styles.thumb, index === heroIndex && styles.thumbActive]}
                  />
                </Pressable>
              ))}
            </ScrollView>
          )}

          <TagChipRow
            tags={item.tags}
            keyPrefix={item.id}
            onTagPress={(tag) =>
              router.push({
                pathname: '/(tabs)/search',
                params: { q: tag },
              } as never)
            }
          />

          {item.trivia ? <TriviaCard trivia={item.trivia} /> : null}

          <CollapsibleSection title="Specifications" icon="speedometer" defaultOpen>
            {item.specifications.map((spec, index) => (
              <SpecBar
                key={specKey(item.id, spec.label, index)}
                spec={spec}
                index={index}
                total={item.specifications.length}
              />
            ))}
          </CollapsibleSection>

          <CollapsibleSection title="Facts & trivia" icon="information-circle" defaultOpen={false}>
            {item.facts.map((fact) => (
              <Pressable
                key={factKey(item.id, fact.id)}
                onPress={() => Haptics.selectionAsync()}
                style={styles.factCard}
              >
                <Text style={styles.factTitle}>{fact.title}</Text>
                <Text style={styles.factBody}>{fact.description}</Text>
              </Pressable>
            ))}
          </CollapsibleSection>

          {item.timeline.length > 0 && (
            <CollapsibleSection title="History timeline" icon="time" defaultOpen={false}>
              {item.timeline.map((event) => (
                <View key={`${event.year}-${event.title}`} style={styles.timelineRow}>
                  <Text style={styles.timelineYear}>{event.year}</Text>
                  <View style={styles.timelineContent}>
                    <Text style={styles.factTitle}>{event.title}</Text>
                    <Text style={styles.factBody}>{event.description}</Text>
                  </View>
                </View>
              ))}
            </CollapsibleSection>
          )}

          {related.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Related</Text>
              <HorizontalCardRow
                items={related}
                cardWidth={200}
                compact
                onPressItem={(rid) => router.push(routes.detail(rid))}
                isFavorite={isFavorite}
                onToggleFavorite={(rid) => toggleFavorite(rid)}
                style={styles.relatedList}
              />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  hero: { height: 300, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroGradient: { ...StyleSheet.absoluteFillObject },
  heroActions: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  heroRight: { flexDirection: 'row', gap: spacing.sm },
  iconButton: {
    backgroundColor: colors.overlay,
    borderRadius: radius.full,
    padding: spacing.sm,
  },
  body: { padding: spacing.md, marginTop: -spacing.lg },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  brand: { ...typography.label, color: colors.accent, marginTop: spacing.xs },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
    lineHeight: 24,
  },
  thumbs: { marginTop: spacing.md, marginBottom: spacing.sm },
  thumb: {
    width: 72,
    height: 56,
    borderRadius: radius.sm,
    marginRight: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbActive: { borderColor: colors.primary },
  sectionTitle: {
    ...typography.subheading,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  factCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  factTitle: { ...typography.subheading, color: colors.text, fontSize: 16 },
  factBody: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  timelineRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  timelineYear: {
    ...typography.label,
    color: colors.primary,
    width: 48,
  },
  timelineContent: { flex: 1 },
  relatedList: { paddingBottom: spacing.xl },
  errorText: { color: colors.text, textAlign: 'center', marginTop: spacing.xl },
  link: { color: colors.accent, textAlign: 'center', marginTop: spacing.md },
});
