import { Redirect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/constants/theme';
import { isOnboardingComplete } from '@/lib/onboarding';
import { routes } from '@/lib/routes';

export default function Index() {
  const { user, loading, firebaseReady } = useAuth();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  const checkOnboarding = useCallback(async () => {
    const done = await isOnboardingComplete();
    setOnboardingDone(done);
  }, []);

  useEffect(() => {
    checkOnboarding();
  }, [checkOnboarding]);

  if (loading || onboardingDone === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!firebaseReady || user) {
    if (!onboardingDone) {
      return <Redirect href={routes.onboarding} />;
    }
    return <Redirect href={routes.home} />;
  }

  return <Redirect href={routes.login} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
