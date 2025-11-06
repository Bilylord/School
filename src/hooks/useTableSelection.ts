import { useState, useCallback } from 'react';

export interface UseTableSelectionReturn<T> {
  selectedItems: T[];
  selectedIds: Set<number | string>;
  isSelected: (id: number | string) => boolean;
  isAllSelected: boolean;
  isSomeSelected: boolean;
  toggleSelection: (item: T, getId: (item: T) => number | string) => void;
  toggleAll: (items: T[], getId: (item: T) => number | string) => void;
  clearSelection: () => void;
  selectItems: (items: T[], getId: (item: T) => number | string) => void;
  getSelectedCount: () => number;
}

/**
 * Hook pour gérer la sélection multiple dans un tableau
 */
export function useTableSelection<T>(): UseTableSelectionReturn<T> {
  const [selectedItems, setSelectedItems] = useState<T[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number | string>>(new Set());

  /**
   * Vérifier si un élément est sélectionné
   */
  const isSelected = useCallback(
    (id: number | string): boolean => {
      return selectedIds.has(id);
    },
    [selectedIds]
  );

  /**
   * Basculer la sélection d'un élément
   */
  const toggleSelection = useCallback(
    (item: T, getId: (item: T) => number | string) => {
      const id = getId(item);

      setSelectedIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) {
          newSet.delete(id);
        } else {
          newSet.add(id);
        }
        return newSet;
      });

      setSelectedItems(prev => {
        const isCurrentlySelected = prev.some(i => getId(i) === id);
        if (isCurrentlySelected) {
          return prev.filter(i => getId(i) !== id);
        } else {
          return [...prev, item];
        }
      });
    },
    []
  );

  /**
   * Basculer la sélection de tous les éléments
   */
  const toggleAll = useCallback(
    (items: T[], getId: (item: T) => number | string) => {
      const allIds = items.map(getId);
      const allSelected = allIds.every(id => selectedIds.has(id));

      if (allSelected) {
        // Tout désélectionner
        setSelectedIds(new Set());
        setSelectedItems([]);
      } else {
        // Tout sélectionner
        setSelectedIds(new Set(allIds));
        setSelectedItems([...items]);
      }
    },
    [selectedIds]
  );

  /**
   * Effacer la sélection
   */
  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
    setSelectedItems([]);
  }, []);

  /**
   * Sélectionner des éléments spécifiques
   */
  const selectItems = useCallback(
    (items: T[], getId: (item: T) => number | string) => {
      const ids = items.map(getId);
      setSelectedIds(new Set(ids));
      setSelectedItems([...items]);
    },
    []
  );

  /**
   * Obtenir le nombre d'éléments sélectionnés
   */
  const getSelectedCount = useCallback((): number => {
    return selectedIds.size;
  }, [selectedIds]);

  /**
   * Vérifier si tous les éléments sont sélectionnés
   */
  const isAllSelected = selectedItems.length > 0;

  /**
   * Vérifier si certains éléments sont sélectionnés (mais pas tous)
   */
  const isSomeSelected = selectedItems.length > 0;

  return {
    selectedItems,
    selectedIds,
    isSelected,
    isAllSelected,
    isSomeSelected,
    toggleSelection,
    toggleAll,
    clearSelection,
    selectItems,
    getSelectedCount,
  };
}
