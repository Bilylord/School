import { useState, useEffect, useCallback } from 'react';
import { cache } from '@/utils/cache';

interface UseCacheOptions<T> {
  key: string;
  fetcher: () => Promise<T>;
  ttl?: number; // Time to live en millisecondes
  enabled?: boolean;
}

export const useCache = <T,>({ key, fetcher, ttl, enabled = true }: UseCacheOptions<T>) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async (forceRefresh = false) => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Vérifier le cache si pas de refresh forcé
      if (!forceRefresh) {
        const cachedData = cache.get<T>(key);
        if (cachedData !== null) {
          setData(cachedData);
          setLoading(false);
          return;
        }
      }

      // Fetch les données
      const freshData = await fetcher();
      
      // Stocker dans le cache
      cache.set(key, freshData, ttl);
      
      setData(freshData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [key, fetcher, ttl, enabled]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refresh = useCallback(() => {
    return fetchData(true);
  }, [fetchData]);

  const invalidate = useCallback(() => {
    cache.delete(key);
  }, [key]);

  return {
    data,
    loading,
    error,
    refresh,
    invalidate,
  };
};
