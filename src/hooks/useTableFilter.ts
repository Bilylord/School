import { useState, useMemo } from 'react';

export type FilterOperator = 
  | 'equals' 
  | 'notEquals' 
  | 'contains' 
  | 'notContains' 
  | 'startsWith' 
  | 'endsWith' 
  | 'greaterThan' 
  | 'lessThan' 
  | 'between'
  | 'isEmpty'
  | 'isNotEmpty';

export interface Filter<T> {
  column: keyof T;
  operator: FilterOperator;
  value: any;
  value2?: any; // Pour l'opérateur 'between'
}

export interface UseTableFilterReturn<T> {
  filteredData: T[];
  filters: Filter<T>[];
  addFilter: (filter: Filter<T>) => void;
  removeFilter: (index: number) => void;
  updateFilter: (index: number, filter: Filter<T>) => void;
  clearFilters: () => void;
  searchByColumn: (column: keyof T, query: string) => void;
  globalSearch: (query: string, columns: (keyof T)[]) => void;
}

/**
 * Hook pour gérer les filtres avancés d'un tableau
 */
export function useTableFilter<T>(data: T[]): UseTableFilterReturn<T> {
  const [filters, setFilters] = useState<Filter<T>[]>([]);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [globalSearchColumns, setGlobalSearchColumns] = useState<(keyof T)[]>([]);

  /**
   * Ajouter un filtre
   */
  const addFilter = (filter: Filter<T>) => {
    setFilters(prev => [...prev, filter]);
  };

  /**
   * Supprimer un filtre
   */
  const removeFilter = (index: number) => {
    setFilters(prev => prev.filter((_, i) => i !== index));
  };

  /**
   * Mettre à jour un filtre
   */
  const updateFilter = (index: number, filter: Filter<T>) => {
    setFilters(prev => prev.map((f, i) => (i === index ? filter : f)));
  };

  /**
   * Effacer tous les filtres
   */
  const clearFilters = () => {
    setFilters([]);
    setGlobalSearchQuery('');
    setGlobalSearchColumns([]);
  };

  /**
   * Recherche par colonne (raccourci pour filtre contains)
   */
  const searchByColumn = (column: keyof T, query: string) => {
    if (!query.trim()) {
      // Supprimer le filtre existant pour cette colonne
      setFilters(prev => prev.filter(f => f.column !== column));
      return;
    }

    // Vérifier si un filtre existe déjà pour cette colonne
    const existingIndex = filters.findIndex(f => f.column === column);

    if (existingIndex >= 0) {
      // Mettre à jour le filtre existant
      updateFilter(existingIndex, {
        column,
        operator: 'contains',
        value: query,
      });
    } else {
      // Ajouter un nouveau filtre
      addFilter({
        column,
        operator: 'contains',
        value: query,
      });
    }
  };

  /**
   * Recherche globale sur plusieurs colonnes
   */
  const globalSearch = (query: string, columns: (keyof T)[]) => {
    setGlobalSearchQuery(query);
    setGlobalSearchColumns(columns);
  };

  /**
   * Vérifier si une valeur correspond à un filtre
   */
  const matchesFilter = (value: any, filter: Filter<T>): boolean => {
    const { operator, value: filterValue, value2 } = filter;

    // Gestion des valeurs nulles/undefined
    if (value === null || value === undefined) {
      return operator === 'isEmpty';
    }

    if (operator === 'isNotEmpty') {
      return value !== null && value !== undefined && value !== '';
    }

    if (operator === 'isEmpty') {
      return value === null || value === undefined || value === '';
    }

    // Conversion en string pour les opérations de texte
    const valueStr = String(value).toLowerCase();
    const filterValueStr = String(filterValue).toLowerCase();

    switch (operator) {
      case 'equals':
        return value === filterValue;

      case 'notEquals':
        return value !== filterValue;

      case 'contains':
        return valueStr.includes(filterValueStr);

      case 'notContains':
        return !valueStr.includes(filterValueStr);

      case 'startsWith':
        return valueStr.startsWith(filterValueStr);

      case 'endsWith':
        return valueStr.endsWith(filterValueStr);

      case 'greaterThan':
        if (typeof value === 'number' && typeof filterValue === 'number') {
          return value > filterValue;
        }
        return valueStr > filterValueStr;

      case 'lessThan':
        if (typeof value === 'number' && typeof filterValue === 'number') {
          return value < filterValue;
        }
        return valueStr < filterValueStr;

      case 'between':
        if (typeof value === 'number' && typeof filterValue === 'number' && typeof value2 === 'number') {
          return value >= filterValue && value <= value2;
        }
        return valueStr >= filterValueStr && valueStr <= String(value2).toLowerCase();

      default:
        return true;
    }
  };

  /**
   * Filtrer les données
   */
  const filteredData = useMemo(() => {
    let result = data;

    // Appliquer les filtres
    if (filters.length > 0) {
      result = result.filter(item => {
        return filters.every(filter => {
          const value = item[filter.column];
          return matchesFilter(value, filter);
        });
      });
    }

    // Appliquer la recherche globale
    if (globalSearchQuery.trim() && globalSearchColumns.length > 0) {
      const query = globalSearchQuery.toLowerCase();
      result = result.filter(item => {
        return globalSearchColumns.some(column => {
          const value = item[column];
          if (value === null || value === undefined) return false;
          return String(value).toLowerCase().includes(query);
        });
      });
    }

    return result;
  }, [data, filters, globalSearchQuery, globalSearchColumns]);

  return {
    filteredData,
    filters,
    addFilter,
    removeFilter,
    updateFilter,
    clearFilters,
    searchByColumn,
    globalSearch,
  };
}
