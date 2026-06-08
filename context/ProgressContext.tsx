import { useAuth } from '@/context/AuthContext';
import { getUserProgress, recordItemView as recordItemViewFirestore, recordTriviaAttempt as recordTriviaAttemptFirestore } from '@/lib/firestore';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

/** Client-side progress data (timestamps handled by Firestore) */
type LocalProgress = {
  userId: string;
  triviaScore: number;
  triviaAttempts: number;
  itemsViewed: string[];
};

type ProgressContextValue = {
  progress: LocalProgress | null;
  loading: boolean;
  triviaScore: number;
  triviaAttempts: number;
  itemsViewed: string[];
  recordTriviaAttempt: (correct: boolean) => Promise<void>;
  recordItemView: (itemId: string) => Promise<void>;
  refreshProgress: () => Promise<void>;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [progress, setProgress] = useState<LocalProgress | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProgress = useCallback(async () => {
    if (!user?.uid) {
      setProgress(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await getUserProgress(user.uid);
      setProgress(data);
    } catch {
      setProgress(null);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const recordTriviaAttempt = useCallback(
    async (correct: boolean) => {
      if (!user?.uid) return;

      // Optimistic update
      setProgress((prev) => {
        if (!prev) {
          return {
            userId: user.uid,
            triviaScore: correct ? 1 : 0,
            triviaAttempts: 1,
            itemsViewed: [],
          };
        }
        return {
          ...prev,
          triviaScore: prev.triviaScore + (correct ? 1 : 0),
          triviaAttempts: prev.triviaAttempts + 1,
        };
      });

      try {
        await recordTriviaAttemptFirestore(user.uid, correct);
      } catch {
        // Firestore sync failed, but local state is updated
      }
    },
    [user?.uid],
  );

  const recordItemView = useCallback(
    async (itemId: string) => {
      if (!user?.uid) return;

      // Optimistic update
      setProgress((prev) => {
        if (!prev) {
          return {
            userId: user.uid,
            triviaScore: 0,
            triviaAttempts: 0,
            itemsViewed: [itemId],
          };
        }
        if (prev.itemsViewed.includes(itemId)) return prev;
        return {
          ...prev,
          itemsViewed: [...prev.itemsViewed, itemId],
        };
      });

      try {
        await recordItemViewFirestore(user.uid, itemId);
      } catch {
        // Firestore sync failed, but local state is updated
      }
    },
    [user?.uid],
  );

  const refreshProgress = useCallback(async () => {
    await loadProgress();
  }, [loadProgress]);

  const value = useMemo(
    () => ({
      progress,
      loading,
      triviaScore: progress?.triviaScore ?? 0,
      triviaAttempts: progress?.triviaAttempts ?? 0,
      itemsViewed: progress?.itemsViewed ?? [],
      recordTriviaAttempt,
      recordItemView,
      refreshProgress,
    }),
    [progress, loading, recordTriviaAttempt, recordItemView, refreshProgress],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}