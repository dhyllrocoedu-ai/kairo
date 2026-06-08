import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';
import type { Specification } from '@/types';

type SpecBarProps = {
  spec: Specification;
  index: number;
  total: number;
};

export function SpecBar({ spec, index, total }: SpecBarProps) {
  const fill = Math.max(0.25, 1 - index / Math.max(total, 1));

  return (
    <View style={styles.row}>
      <View style={styles.labelCol}>
        <Text style={styles.label}>{spec.label}</Text>
        <Text style={styles.value}>{spec.value}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${fill * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: spacing.md },
  labelCol: { marginBottom: spacing.xs },
  label: { ...typography.caption, color: colors.textMuted },
  value: { color: colors.text, fontWeight: '600', fontSize: 15 },
  track: {
    height: 6,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
});
