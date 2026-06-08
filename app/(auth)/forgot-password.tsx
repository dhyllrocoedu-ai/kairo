import { AuthTextField } from '@/components/AuthTextField';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { getFirebaseAuth } from '@/lib/firebase';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useState } from 'react';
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

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for resend
  if (countdown > 0) {
    setTimeout(() => setCountdown(countdown - 1), 1000);
  }

  async function handleSendReset() {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const auth = getFirebaseAuth();
      if (!auth) {
        setError('Authentication service not available.');
        setLoading(false);
        return;
      }

      await sendPasswordResetEmail(auth, trimmedEmail);
      setSent(true);
      setCountdown(60);
    } catch (err: any) {
      console.error('Password reset error:', err);
      // Firebase errors
      if (err.code === 'auth/user-not-found') {
        // For security, pretend success even if user not found
        setSent(true);
        setCountdown(60);
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many attempts. Please try again later.');
      } else {
        setError('Failed to send reset email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (countdown > 0) return;
    await handleSendReset();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScreenHeader
          title={sent ? 'Check Your Email' : 'Reset Password'}
          showBack
          onBackPress={() => {
            if (sent) {
              setSent(false);
              setEmail('');
            } else {
              router.replace('/(auth)/login');
            }
          }}
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {!sent ? (
              <>
                <View style={styles.iconContainer}>
                  <Ionicons name="lock-closed" size={64} color={colors.accent} />
                </View>

                <Text style={styles.title}>Forgot Password?</Text>
                <Text style={styles.description}>
                  Enter your email address and we'll send you a link to reset your password.
                </Text>

                <AuthTextField
                  label="Email Address"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setError('');
                  }}
                  keyboardType="email-address"
                  autoComplete="email"
                  placeholder="your@email.com"
                  autoCapitalize="none"
                />

                <Pressable
                  style={[styles.primaryButton, loading && styles.buttonDisabled]}
                  onPress={handleSendReset}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <>
                      <Ionicons name="send" size={20} color="#FFF" />
                      <Text style={styles.primaryButtonText}>Send Reset Link</Text>
                    </>
                  )}
                </Pressable>

                {error && <Text style={styles.errorText}>{error}</Text>}

                <Pressable
                  style={styles.backLink}
                  onPress={() => router.replace('/(auth)/login')}
                >
                  <Ionicons name="arrow-back" size={16} color={colors.textSecondary} />
                  <Text style={styles.backLinkText}>Back to Login</Text>
                </Pressable>
              </>
            ) : (
              <>
                <View style={styles.iconContainer}>
                  <Ionicons name="mail-open" size={64} color={colors.success} />
                </View>

                <Text style={styles.title}>Email Sent!</Text>
                <Text style={styles.description}>
                  We've sent a password reset link to{'\n'}
                  <Text style={styles.contactInline}>{email}</Text>
                </Text>

                <View style={styles.infoBox}>
                  <Ionicons name="information-circle" size={20} color={colors.primary} />
                  <Text style={styles.infoText}>
                    Check your inbox and spam folder. The link expires in 1 hour.
                  </Text>
                </View>

                {/* Resend */}
                <View style={styles.resendRow}>
                  <Text style={styles.resendText}>Didn't receive the email? </Text>
                  {countdown > 0 ? (
                    <Text style={styles.countdownText}>Resend in {countdown}s</Text>
                  ) : (
                    <Pressable onPress={handleResend}>
                      <Text style={styles.resendLink}>Resend Email</Text>
                    </Pressable>
                  )}
                </View>

                <Pressable
                  style={styles.primaryButton}
                  onPress={() => router.replace('/(auth)/login')}
                >
                  <Ionicons name="arrow-forward" size={20} color="#FFF" />
                  <Text style={styles.primaryButtonText}>Back to Login</Text>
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
  contactInline: {
    color: colors.accent,
    fontWeight: '600',
  },

  // Info Box
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    width: '100%',
    backgroundColor: colors.primary + '10',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  infoText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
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

  // Resend
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  resendText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  resendLink: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  countdownText: {
    ...typography.caption,
    color: colors.textMuted,
  },

  // Back link
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.lg,
  },
  backLinkText: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  // Error
  errorText: {
    ...typography.caption,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});