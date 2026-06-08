import { colors, radius, spacing, typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

type AuthTextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  isPassword?: boolean;
};

export function AuthTextField({ label, error, isPassword, style, ...props }: AuthTextFieldProps) {
  const [secure, setSecure] = useState(!!isPassword);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputContainer, error && styles.inputError]}>
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={[styles.input, isPassword && styles.inputWithIcon, style]}
          secureTextEntry={secure}
          {...props}
        />
        {isPassword && (
          <Pressable
            onPress={() => setSecure((s) => !s)}
            style={styles.iconButton}
            hitSlop={8}
          >
            <Ionicons
              name={secure ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={colors.textMuted}
            />
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  input: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    ...typography.body,
  },
  inputWithIcon: {
    paddingRight: spacing.xs,
  },
  iconButton: {
    padding: spacing.sm,
    marginRight: spacing.xs,
  },
  inputError: {
    borderColor: colors.primary,
  },
  error: {
    ...typography.caption,
    color: colors.primary,
    marginTop: spacing.xs,
  },
});