import { darkColors as colors } from '@/constants/theme';
import { AuthProvider } from '@/context/AuthContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { ProgressProvider } from '@/context/ProgressContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { UserProfileProvider } from '@/context/UserProfileContext';
import { fixCommentCounts } from '@/lib/social';
import {
  setupForegroundNotificationListener,
  setupNotificationResponseListener,
} from '@/lib/pushNotifications';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  // TEMP: Fix corrupted comment counts — remove this useEffect after one launch
  useEffect(() => {
    fixCommentCounts().catch((err) => console.error('fixCommentCounts failed:', err));
  }, []);

  // Set up push notification listeners
  useEffect(() => {
    const foreSub = setupForegroundNotificationListener((notification) => {
      // Foreground notifications are handled by setNotificationHandler in pushNotifications.ts
    });

    const respSub = setupNotificationResponseListener((response) => {
      const data = response.notification?.request?.content?.data;
      if (data?.type === 'chat' && data?.chatId) {
        router.push(`/chat/${data.chatId}`);
      } else if (data?.type === 'profile' && data?.fromUid) {
        router.push(`/profile/${data.fromUid}`);
      } else if (data?.postId) {
        router.push(`/post/${data.postId}`);
      }
    });

    return () => {
      foreSub?.remove();
      respSub?.remove();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <AuthProvider>
          <UserProfileProvider>
            <ThemeProvider>
            <FavoritesProvider>
              <ProgressProvider>
                <NotificationProvider>
                <StatusBar style="light" />
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.background },
                    animation: 'slide_from_right',
                  }}
                >
                  <Stack.Screen name="index" />
                  <Stack.Screen name="onboarding" />
                  <Stack.Screen name="(auth)" />
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen
                    name="detail/[id]"
                    options={{ presentation: 'card', animation: 'slide_from_bottom' }}
                  />
                  <Stack.Screen name="collection/[id]" />
                  <Stack.Screen
                    name="gear/edit"
                    options={{ presentation: 'modal' }}
                  />
                </Stack>
                </NotificationProvider>
              </ProgressProvider>
            </FavoritesProvider>
            </ThemeProvider>
          </UserProfileProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
