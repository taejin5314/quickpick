import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'qp_passed_cards';
const EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

type PassedMap = Record<string, number>; // id → timestamp

export function usePassedCards() {
  const [passedMap, setPassedMap] = useState<PassedMap>({});
  const [loaded, setLoaded] = useState(false);

  // Load from storage on mount, prune expired entries
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (raw) {
        const stored: PassedMap = JSON.parse(raw);
        const now = Date.now();
        const pruned: PassedMap = {};
        for (const [id, ts] of Object.entries(stored)) {
          if (now - ts < EXPIRY_MS) pruned[id] = ts;
        }
        setPassedMap(pruned);
      }
      setLoaded(true);
    });
  }, []);

  const markPassed = useCallback((id: string) => {
    setPassedMap(prev => {
      const next = { ...prev, [id]: Date.now() };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isRecentlyPassed = useCallback(
    (id: string) => {
      const ts = passedMap[id];
      return ts !== undefined && Date.now() - ts < EXPIRY_MS;
    },
    [passedMap],
  );

  const clearAllPassed = useCallback(() => {
    setPassedMap({});
    AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return { markPassed, isRecentlyPassed, clearAllPassed, loaded };
}
