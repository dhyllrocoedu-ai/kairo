import { colors, layout, spacing, typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  rightAction?: ReactNode;
};

export function ScreenHeader({ title, subtitle, showBack = false, onBackPress, rightAction }: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {showBack && (
          <Pressable style={styles.backButton} onPress={onBackPress || (() => router.back())}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
        )}
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {rightAction ? <View style={styles.rightAction}>{rightAction}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    ...(Platform.OS === 'web' ? { paddingHorizontal: layout.webPadding } : {}),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    ...(Platform.OS === 'web'
      ? { maxWidth: layout.maxContentWidth, width: '100%', alignSelf: 'center' }
      : {}),
  },
  backButton: {
    padding: spacing.xs,
    marginLeft: -spacing.xs,
    marginRight: spacing.sm,
    marginTop: 4,
  },
  textContainer: {
    flex: 1,
  },
  rightAction: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
