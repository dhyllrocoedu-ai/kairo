import { useAuth } from '@/context/AuthContext';
import { getUserFavorites, setUserFavorites, toggleFavoriteItem } from '@/lib/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const STORAGE_KEY = '@infomakina/favorites';

type FavoritesContextValue = {
  favorites: string[];
  loading: boolean;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function storageKeyForUser(uid: string | null) {
  return uid ? `${STORAGE_KEY}/${uid}` : `${STORAGE_KEY}/guest`;
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        // Authenticated users: load from Firestore
        if (user?.uid) {
          const firestoreFavs = await getUserFavorites(user.uid);
          if (!cancelled) {
            setFavorites(firestoreFavs);
            // Also cache locally for offline access
            await AsyncStorage.setItem(storageKeyForUser(user.uid), JSON.stringify(firestoreFavs));
          }
        } else {
          // Guest users: load from AsyncStorage
          const raw = await AsyncStorage.getItem(storageKeyForUser(null));
          if (!cancelled) {
            setFavorites(raw ? (JSON.parse(raw) as string[]) : []);
          }
        }
      } catch {
        if (!cancelled) {
          // Fallback to local storage on error
          const raw = await AsyncStorage.getItem(storageKeyForUser(user?.uid ?? null));
          setFavorites(raw ? (JSON.parse(raw) as string[]) : []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const persist = useCallback(
    async (next: string[]) => {
      setFavorites(next);
      // Always cache locally for offline access
      await AsyncStorage.setItem(storageKeyForUser(user?.uid ?? null), JSON.stringify(next));
      // Sync to Firestore for authenticated users
      if (user?.uid) {
        try {
          await setUserFavorites(user.uid, next);
        } catch {
          // Firestore sync failed, but local cache is updated
        }
      }
    },
    [user?.uid],
  );

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const toggleFavorite = useCallback(
    async (id: string) => {
      const next = favorites.includes(id)
        ? favorites.filter((f) => f !== id)
        : [...favorites, id];

      // Optimistic update
      setFavorites(next);
      await AsyncStorage.setItem(storageKeyForUser(user?.uid ?? null), JSON.stringify(next));

      // Sync to Firestore for authenticated users
      if (user?.uid) {
        try {
          await toggleFavoriteItem(user.uid, id);
        } catch {
          // Firestore sync failed, but local state is updated
        }
      }
    },
    [favorites, user?.uid],
  );

  const value = useMemo(
    () => ({ favorites, loading, isFavorite, toggleFavorite }),
    [favorites, loading, isFavorite, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}