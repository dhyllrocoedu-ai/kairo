import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';

type QuickExploreCardProps = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  count: number;
  onPress: () => void;
};

export function QuickExploreCard({ label, icon, count, onPress }: QuickExploreCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={24} color={colors.primary} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.count}>{count} items</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 110,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  label: { ...typography.caption, color: colors.text, fontWeight: '600' },
  count: { ...typography.label, color: colors.textMuted, marginTop: 2 },
});
