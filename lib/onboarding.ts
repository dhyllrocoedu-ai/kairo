import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@kairo/onboarding_completed';

export async function isOnboardingComplete(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    return data.completed === true;
  } catch {
    return false;
  }
}

export async function markOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ completed: true, completedAt: new Date().toISOString() }),
  );
}
