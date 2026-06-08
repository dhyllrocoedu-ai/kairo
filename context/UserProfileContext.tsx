import { useAuth } from '@/context/AuthContext';
import {
  addConnectedAccount,
  createDefaultProfile,
  getActiveSessions,
  getUserProfile,
  removeAllOtherSessions,
  removeConnectedAccount,
  removeSession,
  saveActiveSession,
  saveFullUserProfile,
  updateFullUserProfile,
  updateNotificationPreferences,
} from '@/lib/firestore';
import {
  ActiveSession,
  ConnectedAccount,
  NotificationPreferences,
  ProfileUpdatePayload,
  UserProfile,
} from '@/types';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

type UserProfileContextValue = {
  profile: UserProfile | null;
  loading: boolean;
  sessions: ActiveSession[];
  sessionsLoading: boolean;
  updateProfile: (data: ProfileUpdatePayload) => Promise<void>;
  updateNotifications: (data: Partial<NotificationPreferences>) => Promise<void>;
  connectAccount: (account: ConnectedAccount) => Promise<void>;
  disconnectAccount: (provider: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshSessions: () => Promise<void>;
  logoutOtherSessions: (currentSessionId: string) => Promise<void>;
  removeSessionById: (sessionId: string) => Promise<void>;
  recordSession: (session: ActiveSession) => Promise<void>;
};

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!user?.uid) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await getUserProfile(user.uid);
      if (data) {
        // Sync emailVerified from Firebase Auth if Firestore says unverified
        // but Firebase Auth says verified
        const firebaseEmailVerified = user.emailVerified ?? false;
        if (firebaseEmailVerified && !data.emailVerified) {
          // Update Firestore to match Firebase Auth
          const updatedProfile = { ...data, emailVerified: true, verificationStatus: 'verified' as const, updatedAt: Date.now() };
          setProfile(updatedProfile);
          await saveFullUserProfile(user.uid, updatedProfile);
        } else {
          setProfile(data);
        }
      } else {
        // First time user — create profile from auth data
        const newProfile = createDefaultProfile(
          user.email || '',
          user.displayName || '',
        );
        // Sync emailVerified from Firebase Auth
        newProfile.emailVerified = user.emailVerified ?? false;
        if (newProfile.emailVerified) {
          newProfile.verificationStatus = 'verified';
        }
        // Detect Google connection
        if (user.providerData.some((p) => p.providerId === 'google.com')) {
          newProfile.connectedAccounts = [{
            provider: 'google',
            connectedAt: Date.now(),
            email: user.email || '',
            displayName: user.displayName || '',
          }];
        }
        setProfile(newProfile);
        await saveFullUserProfile(user.uid, newProfile);
      }
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [user?.uid, user?.displayName, user?.email, user?.emailVerified, user?.providerData]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const updateProfile = useCallback(
    async (data: ProfileUpdatePayload) => {
      if (!user?.uid) return;

      // Optimistic update — handle nested notifications properly
      setProfile((prev) => {
        if (!prev) return prev;
        const updated: UserProfile = {
          ...prev,
          updatedAt: Date.now(),
        };
        // Merge top-level fields
        if (data.displayName !== undefined) updated.displayName = data.displayName;
        if (data.username !== undefined) updated.username = data.username;
        if (data.firstName !== undefined) updated.firstName = data.firstName;
        if (data.lastName !== undefined) updated.lastName = data.lastName;
        if (data.bio !== undefined) updated.bio = data.bio;
        if (data.photoURL !== undefined) updated.photoURL = data.photoURL;
        if (data.phone !== undefined) updated.phone = data.phone;
        if (data.theme !== undefined) updated.theme = data.theme;
        if (data.language !== undefined) updated.language = data.language;
        if (data.timezone !== undefined) updated.timezone = data.timezone;
        if (data.dateFormat !== undefined) updated.dateFormat = data.dateFormat;
        if (data.currency !== undefined) updated.currency = data.currency;
        if (data.metricUnits !== undefined) updated.metricUnits = data.metricUnits;
        if (data.visibility !== undefined) updated.visibility = data.visibility;
        if (data.allowProfileDiscovery !== undefined) updated.allowProfileDiscovery = data.allowProfileDiscovery;
        if (data.showActivityStatus !== undefined) updated.showActivityStatus = data.showActivityStatus;
        // Merge nested notifications
        if (data.notifications) {
          updated.notifications = { ...prev.notifications, ...data.notifications };
        }
        return updated;
      });

      try {
        await updateFullUserProfile(user.uid, data);
      } catch {
        // Firestore sync failed, but local state is updated
      }
    },
    [user?.uid],
  );

  const updateNotifications = useCallback(
    async (data: Partial<NotificationPreferences>) => {
      if (!user?.uid) return;

      // Optimistic update
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              notifications: { ...prev.notifications, ...data },
              updatedAt: Date.now(),
            }
          : prev,
      );

      try {
        await updateNotificationPreferences(user.uid, data);
      } catch {
        // Sync failed
      }
    },
    [user?.uid],
  );

  const connectAccount = useCallback(
    async (account: ConnectedAccount) => {
      if (!user?.uid) return;

      setProfile((prev) => {
        if (!prev) return prev;
        const filtered = prev.connectedAccounts.filter((a) => a.provider !== account.provider);
        return { ...prev, connectedAccounts: [...filtered, account] };
      });

      try {
        await addConnectedAccount(user.uid, account);
      } catch {
        // Sync failed
      }
    },
    [user?.uid],
  );

  const disconnectAccount = useCallback(
    async (provider: string) => {
      if (!user?.uid) return;

      setProfile((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          connectedAccounts: prev.connectedAccounts.filter((a) => a.provider !== provider),
        };
      });

      try {
        await removeConnectedAccount(user.uid, provider);
      } catch {
        // Sync failed
      }
    },
    [user?.uid],
  );

  const refreshProfile = useCallback(async () => {
    await loadProfile();
  }, [loadProfile]);

  const refreshSessions = useCallback(async () => {
    if (!user?.uid) return;
    setSessionsLoading(true);
    try {
      const data = await getActiveSessions(user.uid);
      setSessions(data.sort((a, b) => b.lastActive - a.lastActive));
    } catch {
      setSessions([]);
    } finally {
      setSessionsLoading(false);
    }
  }, [user?.uid]);

  const logoutOtherSessions = useCallback(
    async (currentSessionId: string) => {
      if (!user?.uid) return;
      try {
        await removeAllOtherSessions(user.uid, currentSessionId);
        setSessions((prev) => prev.filter((s) => s.id === currentSessionId));
      } catch {
        // Sync failed
      }
    },
    [user?.uid],
  );

  const removeSessionById = useCallback(
    async (sessionId: string) => {
      if (!user?.uid) return;
      try {
        await removeSession(user.uid, sessionId);
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      } catch {
        // Sync failed
      }
    },
    [user?.uid],
  );

  const recordSession = useCallback(
    async (session: ActiveSession) => {
      if (!user?.uid) return;
      try {
        await saveActiveSession(user.uid, session);
      } catch {
        // Sync failed
      }
    },
    [user?.uid],
  );

  const value = useMemo(
    () => ({
      profile,
      loading,
      sessions,
      sessionsLoading,
      updateProfile,
      updateNotifications,
      connectAccount,
      disconnectAccount,
      refreshProfile,
      refreshSessions,
      logoutOtherSessions,
      removeSessionById,
      recordSession,
    }),
    [
      profile,
      loading,
      sessions,
      sessionsLoading,
      updateProfile,
      updateNotifications,
      connectAccount,
      disconnectAccount,
      refreshProfile,
      refreshSessions,
      logoutOtherSessions,
      removeSessionById,
      recordSession,
    ],
  );

  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}

export function useUserProfile() {
  const ctx = useContext(UserProfileContext);
  if (!ctx) throw new Error('useUserProfile must be used within UserProfileProvider');
  return ctx;
}