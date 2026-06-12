import type { Href } from 'expo-router';

export const routes = {
  home: '/(tabs)' as Href,
  login: '/(auth)/login' as Href,
  register: '/(auth)/register' as Href,
  forgotPassword: '/(auth)/forgot-password' as Href,
  verifyEmail: '/(auth)/verify-email' as Href,
  changePassword: '/(tabs)/change-password' as Href,
  detail: (id: string) => `/detail/${id}` as Href,
  onboarding: '/onboarding' as Href,
  collection: (id: string) => `/collection/${id}` as Href,
  gearEdit: '/gear/edit' as Href,
  // Chat routes
  messages: '/(tabs)/messages' as Href,
  chat: (id: string) => `/chat/${id}` as Href,
  chatSettings: (id: string) => `/chat/settings/${id}` as Href,
  newChat: '/chat/new' as Href,
  newGroupChat: '/chat/new-group' as Href,
  // Notification routes
  notifications: '/(tabs)/notifications' as Href,
  favorites: '/(tabs)/favorites' as Href,
};
