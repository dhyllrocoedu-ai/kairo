import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';

type TagChipRowProps = {
  tags: string[];
  onTagPress: (tag: string) => void;
  keyPrefix?: string;
};

export function TagChipRow({ tags, onTagPress, keyPrefix }: TagChipRowProps) {
  const uniqueTags = [...new Set(tags)];

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {uniqueTags.map((tag, index) => (
        <Pressable
          key={keyPrefix ? `${keyPrefix}-tag-${index}-${tag}` : `tag-${index}-${tag}`}
          onPress={() => onTagPress(tag)}
          style={styles.chip}
        >
          <Text style={styles.text}>#{tag}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: { ...typography.caption, color: colors.accent, fontWeight: '600' },
});
