"use client";

import { useState, useCallback, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function useLocalStorage<T>(key: string, initialValue: T) {
  const isLoaded = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [error, setError] = useState<string | null>(null);

  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      if (item) return JSON.parse(item) as T;
      window.localStorage.setItem(key, JSON.stringify(initialValue));
      return initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        setStoredValue((prev) => {
          const next = value instanceof Function ? value(prev) : value;
          try {
            window.localStorage.setItem(key, JSON.stringify(next));
            setError(null);
          } catch (storageErr) {
            setError(
              storageErr instanceof Error
                ? storageErr.message
                : "Failed to persist changes to localStorage"
            );
          }
          return next;
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected state update error");
      }
    },
    [key]
  );

  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to clear localStorage");
    }
  }, [key, initialValue]);

  return { value: storedValue, setValue, removeValue, isLoaded, error };
}
