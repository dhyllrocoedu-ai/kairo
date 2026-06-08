import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useUserProfile } from '@/context/UserProfileContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { sendEmailVerification } from 'firebase/auth';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function VerifyEmailScreen() {
  const { user, refreshUser } = useAuth();
  const { profile, refreshProfile } = useUserProfile();

  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Check if already verified
  useEffect(() => {
    if (user?.emailVerified || profile?.emailVerified) {
      Alert.alert('Email Verified', 'Your email is already verified!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    }
  }, [user?.emailVerified, profile?.emailVerified]);

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="Verify Email" showBack />
        <View style={styles.centered}>
          <Text style={styles.errorText}>You must be signed in to verify your email.</Text>
        </View>
      </SafeAreaView>
    );
  }

  async function handleSendVerification() {
    if (!user) return;

    setError('');
    setLoading(true);

    try {
      await sendEmailVerification(user);
      setSent(true);
      setCountdown(60);
    } catch (err: any) {
      const message = err?.message || 'Failed to send verification email.';
      
      // Handle rate limiting
      if (message.includes('too-many-requests')) {
        setError('Too many requests. Please wait a minute before trying again.');
        setCountdown(60);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckVerification() {
    if (!user) return;

    setLoading(true);
    try {
      // Reload user to get latest emailVerified status from Firebase
      await refreshUser();
      
      if (user.emailVerified) {
        // Sync to Firestore
        await refreshProfile();
        Alert.alert('Success!', 'Your email has been verified!', [
          { text: 'Continue', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('Not Yet Verified', 'Please check your email and click the verification link, then try again.');
      }
    } catch {
      setError('Failed to check verification status.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (countdown > 0) return;
    setSent(false);
    await handleSendVerification();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenHeader title="Verify Email" showBack />

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Ionicons 
                name={sent ? 'mail-open' : 'mail'} 
                size={64} 
                color={colors.accent} 
              />
            </View>

            <Text style={styles.title}>
              {sent ? 'Check Your Email' : 'Verify Your Email'}
            </Text>
            
            <Text style={styles.description}>
              {sent 
                ? `We've sent a verification link to:\n${user.email}`
                : `We'll send a verification link to:\n${user.email}`
              }
            </Text>

            {!sent ? (
              <Pressable
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={handleSendVerification}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="send" size={20} color="#FFF" />
                    <Text style={styles.primaryButtonText}>Send Verification Email</Text>
                  </>
                )}
              </Pressable>
            ) : (
              <>
                <Pressable
                  style={[styles.primaryButton, loading && styles.buttonDisabled]}
                  onPress={handleCheckVerification}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                      <Text style={styles.primaryButtonText}>I've Verified My Email</Text>
                    </>
                  )}
                </Pressable>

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
              </>
            )}

            {error && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.infoBox}>
              <Ionicons name="information-circle" size={16} color={colors.textMuted} />
              <Text style={styles.infoText}>
                {sent 
                  ? "Check your inbox and spam folder. Click the link in the email to verify your account, then tap 'I've Verified My Email'."
                  : 'Firebase will send a verification email with a link. Click the link to verify your email address.'
                }
              </Text>
            </View>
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
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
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

  // Info Box
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoText: {
    ...typography.caption,
    color: colors.textMuted,
    flex: 1,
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

  // Error
  errorText: {
    ...typography.caption,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});