import { useState, useMemo } from 'react';

export type SortDirection = 'asc' | 'desc' | null;

export interface SortConfig<T> {
  key: keyof T | null;
  direction: SortDirection;
}

export interface UseTableSortReturn<T> {
  sortedData: T[];
  sortConfig: SortConfig<T>;
  requestSort: (key: keyof T) => void;
  getSortIcon: (key: keyof T) => string;
  clearSort: () => void;
}

/**
 * Hook pour gérer le tri des colonnes d'un tableau
 */
export function useTableSort<T>(data: T[], initialSort?: SortConfig<T>): UseTableSortReturn<T> {
  const [sortConfig, setSortConfig] = useState<SortConfig<T>>(
    initialSort || { key: null, direction: null }
  );

  /**
   * Demander un tri sur une colonne
   */
  const requestSort = (key: keyof T) => {
    let direction: SortDirection = 'asc';

    // Si on clique sur la même colonne, changer la direction
    if (sortConfig.key === key) {
      if (sortConfig.direction === 'asc') {
        direction = 'desc';
      } else if (sortConfig.direction === 'desc') {
        direction = null; // Retour à l'ordre initial
      }
    }

    setSortConfig({ key, direction });
  };

  /**
   * Effacer le tri
   */
  const clearSort = () => {
    setSortConfig({ key: null, direction: null });
  };

  /**
   * Obtenir l'icône de tri pour une colonne
   */
  const getSortIcon = (key: keyof T): string => {
    if (sortConfig.key !== key) {
      return '⇅'; // Icône neutre
    }

    if (sortConfig.direction === 'asc') {
      return '↑'; // Tri ascendant
    }

    if (sortConfig.direction === 'desc') {
      return '↓'; // Tri descendant
    }

    return '⇅';
  };

  /**
   * Trier les données
   */
  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) {
      return data;
    }

    const sorted = [...data].sort((a, b) => {
      const aValue = a[sortConfig.key!];
      const bValue = b[sortConfig.key!];

      // Gestion des valeurs nulles/undefined
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      // Comparaison de nombres
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }

      // Comparaison de dates
      if (aValue instanceof Date && bValue instanceof Date) {
        return sortConfig.direction === 'asc'
          ? aValue.getTime() - bValue.getTime()
          : bValue.getTime() - aValue.getTime();
      }

      // Comparaison de chaînes (insensible à la casse)
      const aString = String(aValue).toLowerCase();
      const bString = String(bValue).toLowerCase();

      if (aString < bString) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aString > bString) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sorted;
  }, [data, sortConfig]);

  return {
    sortedData,
    sortConfig,
    requestSort,
    getSortIcon,
    clearSort,
  };
}
