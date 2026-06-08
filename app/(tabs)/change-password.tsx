import { AuthTextField } from '@/components/AuthTextField';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { getFirebaseAuth } from '@/lib/firebase';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Step = 'current-password' | 'new-password' | 'success';

export default function ChangePasswordScreen() {
  const { user } = useAuth();

  const [step, setStep] = useState<Step>('current-password');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleVerifyCurrentPassword() {
    if (!currentPassword) {
      setError('Please enter your current password.');
      return;
    }

    if (!user?.email) {
      setError('User email not found.');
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

      // Re-authenticate with current password (Firebase native)
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Verification successful, proceed to new password step
      setStep('new-password');
      setError('');
    } catch (err: unknown) {
      const firebaseError = err as { code?: string };
      if (firebaseError.code === 'auth/invalid-credential' || firebaseError.code === 'auth/wrong-password') {
        setError('Current password is incorrect.');
      } else if (firebaseError.code === 'auth/too-many-requests') {
        setError('Too many attempts. Please try again later.');
      } else {
        setError('Verification failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdatePassword() {
    if (!newPassword || !confirmPassword) {
      setError('Please fill in both password fields.');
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

    if (!user) {
      setError('User not found.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await updatePassword(user, newPassword);
      setStep('success');
    } catch (err: unknown) {
      const firebaseError = err as { code?: string };
      if (firebaseError.code === 'auth/requires-recent-login') {
        Alert.alert(
          'Session Expired',
          'For security, please sign in again before changing your password.',
          [{ text: 'OK' }],
        );
        setStep('current-password');
        setCurrentPassword('');
      } else {
        setError('Failed to update password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="Change Password" showBack />
        <View style={styles.centered}>
          <Text style={styles.errorText}>You must be signed in to change your password.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenHeader title="Change Password" showBack />

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            {step === 'current-password' && (
              <>
                <View style={styles.iconContainer}>
                  <Ionicons name="lock-closed" size={64} color={colors.accent} />
                </View>

                <Text style={styles.title}>Verify Identity</Text>
                <Text style={styles.description}>
                  Enter your current password to verify your identity before changing your password.
                </Text>

                <AuthTextField
                  label="Current Password"
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  isPassword
                  autoComplete="current-password"
                  placeholder="Enter current password"
                />

                <Pressable
                  style={[styles.primaryButton, loading && styles.buttonDisabled]}
                  onPress={handleVerifyCurrentPassword}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <>
                      <Ionicons name="shield-checkmark" size={20} color="#FFF" />
                      <Text style={styles.primaryButtonText}>Verify & Continue</Text>
                    </>
                  )}
                </Pressable>

                {error && <Text style={styles.errorText}>{error}</Text>}
              </>
            )}

            {step === 'new-password' && (
              <>
                <View style={styles.iconContainer}>
                  <Ionicons name="key" size={64} color={colors.accent} />
                </View>

                <Text style={styles.title}>Set New Password</Text>
                <Text style={styles.description}>
                  Identity verified! Create a new password for your account.
                </Text>

                <AuthTextField
                  label="New Password"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  isPassword
                  autoComplete="new-password"
                  placeholder="Min. 6 characters"
                />

                <AuthTextField
                  label="Confirm New Password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  isPassword
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                />

                <Pressable
                  style={[styles.primaryButton, loading && styles.buttonDisabled]}
                  onPress={handleUpdatePassword}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                      <Text style={styles.primaryButtonText}>Update Password</Text>
                    </>
                  )}
                </Pressable>

                {error && <Text style={styles.errorText}>{error}</Text>}
              </>
            )}

            {step === 'success' && (
              <>
                <View style={styles.iconContainer}>
                  <Ionicons name="checkmark-circle" size={64} color={colors.success} />
                </View>

                <Text style={styles.title}>Password Updated!</Text>
                <Text style={styles.description}>
                  Your password has been changed successfully.
                </Text>

                <Pressable
                  style={styles.primaryButton}
                  onPress={() => router.back()}
                >
                  <Ionicons name="arrow-back" size={20} color="#FFF" />
                  <Text style={styles.primaryButtonText}>Back to Profile</Text>
                </Pressable>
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

  // Error
  errorText: {
    ...typography.caption,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});