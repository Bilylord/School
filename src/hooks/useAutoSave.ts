import { useEffect, useRef, useCallback } from 'react';
import { useDebounce } from './useDebounce';

interface UseAutoSaveOptions<T> {
  data: T;
  onSave: (data: T) => void | Promise<void>;
  delay?: number;
  enabled?: boolean;
  storageKey?: string;
}

/**
 * Hook pour sauvegarder automatiquement les données d'un formulaire
 * Utilise le debouncing pour éviter trop de sauvegardes
 */
export const useAutoSave = <T,>({
  data,
  onSave,
  delay = 2000,
  enabled = true,
  storageKey,
}: UseAutoSaveOptions<T>) => {
  const debouncedData = useDebounce(data, delay);
  const isFirstRender = useRef(true);
  const lastSavedData = useRef<T>(data);

  // Sauvegarder dans localStorage si une clé est fournie
  const saveToLocalStorage = useCallback((dataToSave: T) => {
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(dataToSave));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde locale:', error);
      }
    }
  }, [storageKey]);

  // Restaurer depuis localStorage
  const restoreFromLocalStorage = useCallback((): T | null => {
    if (!storageKey) return null;

    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        return JSON.parse(saved) as T;
      }
    } catch (error) {
      console.error('Erreur lors de la restauration:', error);
    }

    return null;
  }, [storageKey]);

  // Supprimer la sauvegarde locale
  const clearLocalStorage = useCallback(() => {
    if (storageKey) {
      localStorage.removeItem(storageKey);
    }
  }, [storageKey]);

  // Effet pour la sauvegarde automatique
  useEffect(() => {
    // Ne pas sauvegarder au premier rendu
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Ne pas sauvegarder si désactivé
    if (!enabled) return;

    // Ne pas sauvegarder si les données n'ont pas changé
    if (JSON.stringify(debouncedData) === JSON.stringify(lastSavedData.current)) {
      return;
    }

    // Sauvegarder
    const save = async () => {
      try {
        await onSave(debouncedData);
        lastSavedData.current = debouncedData;
        saveToLocalStorage(debouncedData);
      } catch (error) {
        console.error('Erreur lors de la sauvegarde automatique:', error);
      }
    };

    save();
  }, [debouncedData, enabled, onSave, saveToLocalStorage]);

  return {
    restoreFromLocalStorage,
    clearLocalStorage,
    saveToLocalStorage,
  };
};
