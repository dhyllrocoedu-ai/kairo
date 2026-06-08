import { AuthTextField } from '@/components/AuthTextField';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { getFirebaseAuth } from '@/lib/firebase';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ResetPasswordScreen() {
  const { oobCode } = useLocalSearchParams<{ oobCode?: string }>();
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);

  // Verify the oobCode on mount
  useEffect(() => {
    async function verifyCode() {
      if (!oobCode) {
        setError('Invalid or missing reset code. Please request a new password reset.');
        setVerifying(false);
        return;
      }

      try {
        const auth = getFirebaseAuth();
        if (!auth) {
          setError('Firebase is not configured.');
          setVerifying(false);
          return;
        }

        // Verify the code and get the email
        const emailFromCode = await verifyPasswordResetCode(auth, oobCode);
        setEmail(emailFromCode);
      } catch {
        setError('Invalid or expired reset code. Please request a new password reset.');
      } finally {
        setVerifying(false);
      }
    }

    verifyCode();
  }, [oobCode]);

  async function handleResetPassword() {
    if (!newPassword) {
      setError('Please enter a new password.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!oobCode) {
      setError('Invalid reset code. Please start over.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const auth = getFirebaseAuth();
      if (!auth) {
        setError('Firebase is not configured.');
        setLoading(false);
        return;
      }

      // Confirm the password reset
      await confirmPasswordReset(auth, oobCode, newPassword);
      setSuccess(true);
    } catch (err: unknown) {
      const firebaseError = err as { code?: string; message?: string };
      if (firebaseError.code === 'auth/expired-action-code') {
        setError('Reset code has expired. Please request a new password reset.');
      } else if (firebaseError.code === 'auth/invalid-action-code') {
        setError('Invalid reset code. Please request a new password reset.');
      } else if (firebaseError.code === 'auth/weak-password') {
        setError('Password is too weak. Please choose a stronger password.');
      } else {
        setError('Failed to reset password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  if (verifying) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title="Reset Password" showBack />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.verifyingText}>Verifying reset code...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (success) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenHeader title="Password Reset" showBack={false} />
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Ionicons name="checkmark-circle" size={64} color={colors.success} />
            </View>

            <Text style={styles.title}>Password Updated!</Text>
            <Text style={styles.description}>
              Your password has been successfully reset. You can now sign in with your new password.
            </Text>

            <Pressable
              style={styles.primaryButton}
              onPress={() => router.replace('/(auth)/login')}
            >
              <Ionicons name="log-in" size={20} color="#FFF" />
              <Text style={styles.primaryButtonText}>Sign In</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScreenHeader title="Reset Password" showBack={false} />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {error && !oobCode ? (
              <>
                {/* Error state - no valid code */}
                <View style={styles.iconContainer}>
                  <Ionicons name="alert-circle" size={64} color={colors.primary} />
                </View>

                <Text style={styles.title}>Invalid Link</Text>
                <Text style={styles.description}>{error}</Text>

                <Pressable
                  style={styles.primaryButton}
                  onPress={() => router.replace('/(auth)/forgot-password')}
                >
                  <Ionicons name="refresh" size={20} color="#FFF" />
                  <Text style={styles.primaryButtonText}>Request New Reset</Text>
                </Pressable>
              </>
            ) : (
              <>
                {/* Password input form */}
                <View style={styles.iconContainer}>
                  <Ionicons name="key" size={64} color={colors.accent} />
                </View>

                <Text style={styles.title}>Create New Password</Text>
                <Text style={styles.description}>
                  Enter a new password for{'\n'}
                  <Text style={styles.emailInline}>{email}</Text>
                </Text>

                <AuthTextField
                  label="New Password"
                  value={newPassword}
                  onChangeText={(text) => {
                    setNewPassword(text);
                    setError('');
                  }}
                  secureTextEntry
                  placeholder="Enter new password"
                  autoCapitalize="none"
                />

                <AuthTextField
                  label="Confirm Password"
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    setError('');
                  }}
                  secureTextEntry
                  placeholder="Confirm new password"
                  autoCapitalize="none"
                />

                <Pressable
                  style={[styles.primaryButton, loading && styles.buttonDisabled]}
                  onPress={handleResetPassword}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                      <Text style={styles.primaryButtonText}>Reset Password</Text>
                    </>
                  )}
                </Pressable>

                {error && <Text style={styles.errorText}>{error}</Text>}
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  keyboardView: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl * 3,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },

  // Icon
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  // Text
  title: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  emailInline: {
    color: colors.accent,
    fontWeight: '600',
  },
  verifyingText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },

  // Buttons
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
  },
  primaryButtonText: {
    ...typography.subheading,
    color: '#FFF',
  },
  buttonDisabled: {
    opacity: 0.5,
  },

  // Error
  errorText: {
    ...typography.caption,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});