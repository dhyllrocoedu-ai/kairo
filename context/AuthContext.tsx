import { isFirebaseConfigured } from '@/config/firebase';
import { getFirebaseAuth } from '@/lib/firebase';
import { getFirebaseDb } from '@/lib/firebase';
import { saveUserProfile } from '@/lib/firestore';
import { registerForPushNotificationsAsync, removePushToken, savePushToken } from '@/lib/pushNotifications';
import * as WebBrowser from 'expo-web-browser';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  reload,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AppState, AppStateStatus } from 'react-native';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

WebBrowser.maybeCompleteAuthSession();

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  firebaseReady: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  register: (email: string, password: string, displayName: string, phone?: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Generate a random string for OAuth state */
function generateRandomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const firebaseReady = isFirebaseConfigured();
  const appStateRef = useRef(AppState.currentState);

  async function updatePresence(uid: string, isOnline: boolean) {
    const firestore = getFirebaseDb();
    if (!firestore) return;
    try {
      const data: Record<string, unknown> = { isOnline };
      if (!isOnline) {
        data.lastSeen = serverTimestamp();
      }
      await setDoc(doc(firestore, 'users', uid), data, { merge: true });
    } catch (error) {
      console.error('[Presence] Failed to update:', error);
    }
  }

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      const prevUid = user?.uid;
      setUser(nextUser);
      setLoading(false);

      if (nextUser) {
        // Set online on sign in
        updatePresence(nextUser.uid, true);

        // Register for push notifications
        try {
          const token = await registerForPushNotificationsAsync();
          if (token) {
            await savePushToken(nextUser.uid, token);
          }
        } catch (error) {
          console.error('Failed to register push token:', error);
        }
      } else {
        // Set offline on sign out
        if (prevUid) {
          updatePresence(prevUid, false);
        }

        // Remove push token
        if (prevUid) {
          try {
            await removePushToken(prevUid);
          } catch (error) {
            console.error('Failed to remove push token:', error);
          }
        }
      }
    });

    // App state listener for presence
    const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      const currentUid = user?.uid;
      if (!currentUid) return;

      if (appStateRef.current.match(/active|inactive/) && state === 'background') {
        updatePresence(currentUid, false);
      } else if (state === 'active') {
        updatePresence(currentUid, true);
      }
      appStateRef.current = state;
    });

    return () => {
      unsubscribe();
      subscription.remove();
    };
  }, [user]);

  const signIn = useCallback(async (email: string, password: string) => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Firebase is not configured. Add your keys to .env or config/firebase.ts');
    const result = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (result.user) {
      await saveUserProfile(result.user.uid, {
        email: result.user.email || email,
        ...(result.user.displayName ? { displayName: result.user.displayName } : {}),
        ...(result.user.photoURL ? { photoURL: result.user.photoURL } : {}),
      });
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Firebase is not configured.');

    const clientId = process.env.EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID || '';
    if (!clientId) {
      throw new Error(
        'Google Sign-In requires EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID in your .env file.\n' +
        'Get it from: Firebase Console → Project Settings → General → Your apps → Web app'
      );
    }

    // Use Expo Auth Proxy redirect — works with Google Web Client IDs
    // Format: https://auth.expo.io/@expo-username/project-slug
    // For anonymous/dev: https://auth.expo.io/@anonymous/InfoMakina
    const expoUsername = process.env.EXPO_PUBLIC_EXPO_USERNAME || 'anonymous';
    const redirectUri = `https://auth.expo.io/@${expoUsername}/InfoMakina`;

    const state = generateRandomString(32);
    const nonce = generateRandomString(32);

    // Build Google OAuth URL manually (no expo-crypto needed)
    const authUrl =
      'https://accounts.google.com/o/oauth2/v2/auth?' +
      new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'id_token',
        scope: 'openid profile email',
        state,
        nonce,
        prompt: 'select_account',
      }).toString();

    const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

    if (result.type === 'success') {
      const url = new URL(result.url);
      // id_token comes in the fragment (#id_token=...)
      const fragment = url.hash.slice(1); // remove leading '#'
      const params = new URLSearchParams(fragment);
      const idToken = params.get('id_token');
      const returnedState = params.get('state');

      if (returnedState !== state) {
        throw new Error('Google Sign-In state mismatch. Please try again.');
      }

      if (!idToken) {
        throw new Error('Google Sign-In did not return an ID token.');
      }

      const credential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, credential);

      await saveUserProfile(userCredential.user.uid, {
        email: userCredential.user.email || '',
        ...(userCredential.user.displayName ? { displayName: userCredential.user.displayName } : {}),
        ...(userCredential.user.photoURL ? { photoURL: userCredential.user.photoURL } : {}),
      });
    } else if (result.type === 'dismiss') {
      throw new Error('Google Sign-In was cancelled.');
    } else {
      throw new Error('Google Sign-In failed. Please try again.');
    }
  }, []);

  const register = useCallback(async (email: string, password: string, displayName: string, phone?: string) => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Firebase is not configured. Add your keys to .env or config/firebase.ts');
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const trimmedName = displayName.trim();
    if (trimmedName) {
      await updateProfile(credential.user, { displayName: trimmedName });
    }
    // Normalize phone number (remove spaces, dashes, etc.)
    const normalizedPhone = phone ? phone.replace(/[\s\-\(\)]/g, '') : undefined;
    await saveUserProfile(credential.user.uid, {
      email: email.trim(),
      ...(trimmedName ? { displayName: trimmedName } : {}),
      ...(normalizedPhone ? { phone: normalizedPhone } : {}),
    });
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Firebase is not configured. Add your keys to .env or config/firebase.ts');
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
  }, []);

  const refreshUser = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth || !auth.currentUser) return;
    await reload(auth.currentUser);
    // Force state update by triggering onAuthStateChanged
    setUser({ ...auth.currentUser });
  }, []);

  const value = useMemo(
    () => ({ user, loading, firebaseReady, signIn, signInWithGoogle, register, resetPassword, logout, refreshUser }),
    [user, loading, firebaseReady, signIn, signInWithGoogle, register, resetPassword, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}