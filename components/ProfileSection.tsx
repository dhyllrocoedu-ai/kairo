import { colors, radius, spacing, typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

type ProfileSectionProps = {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultExpanded?: boolean;
};

export function ProfileSection({
  title,
  icon,
  children,
  collapsible = false,
  defaultExpanded = true,
}: ProfileSectionProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {icon && (
          <Ionicons name={icon} size={18} color={colors.textMuted} style={styles.headerIcon} />
        )}
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.md,
    marginTop: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  headerIcon: {
    marginRight: spacing.sm,
  },
  title: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  content: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
});