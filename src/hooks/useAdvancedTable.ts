import { useTableSort, SortConfig } from './useTableSort';
import { useTableFilter, Filter } from './useTableFilter';
import { useTableSelection } from './useTableSelection';
import { usePagination } from './usePagination';

export interface UseAdvancedTableOptions<T> {
  data: T[];
  initialSort?: SortConfig<T>;
  itemsPerPage?: number;
  getId: (item: T) => number | string;
}

export interface UseAdvancedTableReturn<T> {
  // Données traitées
  displayedData: T[];
  processedData: T[];
  
  // Tri
  sortConfig: SortConfig<T>;
  requestSort: (key: keyof T) => void;
  getSortIcon: (key: keyof T) => string;
  clearSort: () => void;
  
  // Filtres
  filters: Filter<T>[];
  addFilter: (filter: Filter<T>) => void;
  removeFilter: (index: number) => void;
  updateFilter: (index: number, filter: Filter<T>) => void;
  clearFilters: () => void;
  searchByColumn: (column: keyof T, query: string) => void;
  globalSearch: (query: string, columns: (keyof T)[]) => void;
  
  // Sélection
  selectedItems: T[];
  selectedIds: Set<number | string>;
  isSelected: (id: number | string) => boolean;
  isAllSelected: boolean;
  isSomeSelected: boolean;
  toggleSelection: (item: T) => void;
  toggleAll: () => void;
  clearSelection: () => void;
  selectItems: (items: T[]) => void;
  getSelectedCount: () => number;
  
  // Pagination
  currentPage: number;
  totalPages: number;
  goToPage: (page: number) => void;
  nextPage: () => void;
  previousPage: () => void;
  canGoNext: boolean;
  canGoPrevious: boolean;
  
  // Stats
  totalItems: number;
  filteredItemsCount: number;
  displayedItemsCount: number;
  
  // Actions
  resetAll: () => void;
}

/**
 * Hook combiné pour gérer toutes les fonctionnalités avancées d'un tableau
 */
export function useAdvancedTable<T>({
  data,
  initialSort,
  itemsPerPage = 10,
  getId,
}: UseAdvancedTableOptions<T>): UseAdvancedTableReturn<T> {
  // Filtres
  const {
    filteredData,
    filters,
    addFilter,
    removeFilter,
    updateFilter,
    clearFilters,
    searchByColumn,
    globalSearch,
  } = useTableFilter(data);

  // Tri
  const {
    sortedData,
    sortConfig,
    requestSort,
    getSortIcon,
    clearSort,
  } = useTableSort(filteredData, initialSort);

  // Sélection
  const {
    selectedItems,
    selectedIds,
    isSelected,
    isAllSelected,
    isSomeSelected,
    toggleSelection: baseToggleSelection,
    toggleAll: baseToggleAll,
    clearSelection,
    selectItems: baseSelectItems,
    getSelectedCount,
  } = useTableSelection<T>();

  // Pagination
  const {
    currentPage,
    totalPages,
    paginatedItems: paginatedData,
    goToPage,
    nextPage,
    previousPage,
  } = usePagination({ items: sortedData, initialItemsPerPage: itemsPerPage });

  // Calculer canGoNext et canGoPrevious
  const canGoNext = currentPage < totalPages;
  const canGoPrevious = currentPage > 1;

  // Wrapper pour toggleSelection avec getId
  const toggleSelection = (item: T) => {
    baseToggleSelection(item, getId);
  };

  // Wrapper pour toggleAll avec getId
  const toggleAll = () => {
    baseToggleAll(paginatedData, getId);
  };

  // Wrapper pour selectItems avec getId
  const selectItems = (items: T[]) => {
    baseSelectItems(items, getId);
  };

  // Réinitialiser tout
  const resetAll = () => {
    clearSort();
    clearFilters();
    clearSelection();
    goToPage(1);
  };

  // Stats
  const totalItems = data.length;
  const filteredItemsCount = filteredData.length;
  const displayedItemsCount = paginatedData.length;

  return {
    // Données
    displayedData: paginatedData,
    processedData: sortedData,
    
    // Tri
    sortConfig,
    requestSort,
    getSortIcon,
    clearSort,
    
    // Filtres
    filters,
    addFilter,
    removeFilter,
    updateFilter,
    clearFilters,
    searchByColumn,
    globalSearch,
    
    // Sélection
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
    
    // Pagination
    currentPage,
    totalPages,
    goToPage,
    nextPage,
    previousPage,
    canGoNext,
    canGoPrevious,
    
    // Stats
    totalItems,
    filteredItemsCount,
    displayedItemsCount,
    
    // Actions
    resetAll,
  };
}
