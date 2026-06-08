import { firebaseConfig, isFirebaseConfigured } from '@/config/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  // @ts-expect-error — RN persistence export
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import { FirebaseStorage, getStorage } from 'firebase/storage';

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let storage: FirebaseStorage | undefined;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured()) return null;

  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return app;
}

export function getFirebaseAuth(): Auth | null {
  if (!isFirebaseConfigured()) return null;

  if (!auth) {
    const firebaseApp = getFirebaseApp();
    if (!firebaseApp) return null;

    try {
      auth = initializeAuth(firebaseApp, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } catch {
      auth = getAuth(firebaseApp);
    }
  }
  return auth;
}

export function getFirebaseStorage(): FirebaseStorage | null {
  if (!isFirebaseConfigured()) return null;

  if (!storage) {
    const firebaseApp = getFirebaseApp();
    if (!firebaseApp) return null;

    try {
      // For Spark plan, we don't need to specify the bucket URL
      // Firebase will automatically use the default bucket from the project config
      storage = getStorage(firebaseApp);
      console.log('[Firebase] Storage initialized successfully');
    } catch (error) {
      console.error('[Firebase] Failed to initialize storage:', error);
      return null;
    }
  }
  return storage;
}
