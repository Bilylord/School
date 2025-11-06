import React, { useState } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Search, Filter, X, CheckSquare, Square, MinusSquare } from 'lucide-react';
import { useAdvancedTable } from '@/hooks/useAdvancedTable';
import { SortConfig } from '@/hooks/useTableSort';

export interface TableColumn<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  searchable?: boolean;
  render?: (value: any, item: T) => React.ReactNode;
  width?: string;
}

export interface TableAction<T> {
  label: string;
  icon?: React.ReactNode;
  onClick: (item: T) => void;
  variant?: 'primary' | 'secondary' | 'danger';
  show?: (item: T) => boolean;
}

export interface BulkAction<T> {
  label: string;
  icon?: React.ReactNode;
  onClick: (items: T[]) => void;
  variant?: 'primary' | 'secondary' | 'danger';
  confirmMessage?: string;
}

export interface TableAdvancedProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  actions?: TableAction<T>[];
  bulkActions?: BulkAction<T>[];
  getId: (item: T) => number | string;
  itemsPerPage?: number;
  initialSort?: SortConfig<T>;
  selectable?: boolean;
  searchable?: boolean;
  emptyMessage?: string;
  className?: string;
}

export function TableAdvanced<T>({
  data,
  columns,
  actions = [],
  bulkActions = [],
  getId,
  itemsPerPage = 10,
  initialSort,
  selectable = false,
  searchable = true,
  emptyMessage = 'Aucune donnée disponible',
  className = '',
}: TableAdvancedProps<T>) {
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [columnSearches, setColumnSearches] = useState<Record<string, string>>({});
  const [showFilters, setShowFilters] = useState(false);

  const table = useAdvancedTable({
    data,
    initialSort,
    itemsPerPage,
    getId,
  });

  // Recherche globale
  const handleGlobalSearch = (query: string) => {
    setGlobalSearchQuery(query);
    const searchableColumns = columns
      .filter(col => col.searchable !== false)
      .map(col => col.key);
    table.globalSearch(query, searchableColumns);
  };

  // Recherche par colonne
  const handleColumnSearch = (column: keyof T, query: string) => {
    setColumnSearches(prev => ({ ...prev, [column as string]: query }));
    table.searchByColumn(column, query);
  };

  // Icône de tri
  const getSortIcon = (column: TableColumn<T>) => {
    if (!column.sortable) return null;

    const icon = table.getSortIcon(column.key);
    
    if (icon === '↑') {
      return <ChevronUp className="w-4 h-4 inline ml-1" />;
    }
    if (icon === '↓') {
      return <ChevronDown className="w-4 h-4 inline ml-1" />;
    }
    return <ChevronsUpDown className="w-4 h-4 inline ml-1 text-gray-400" />;
  };

  // Icône de checkbox
  const getCheckboxIcon = () => {
    if (table.isAllSelected && table.getSelectedCount() === table.displayedItemsCount) {
      return <CheckSquare className="w-5 h-5 text-blue-600" />;
    }
    if (table.isSomeSelected) {
      return <MinusSquare className="w-5 h-5 text-blue-600" />;
    }
    return <Square className="w-5 h-5 text-gray-400" />;
  };

  // Exécuter une action groupée
  const handleBulkAction = async (action: BulkAction<T>) => {
    if (action.confirmMessage) {
      if (!confirm(action.confirmMessage)) {
        return;
      }
    }
    
    await action.onClick(table.selectedItems);
    table.clearSelection();
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Barre d'outils */}
      <div className="flex items-center justify-between gap-4">
        {/* Recherche globale */}
        {searchable && (
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={globalSearchQuery}
                onChange={(e) => handleGlobalSearch(e.target.value)}
                placeholder="Rechercher..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {globalSearchQuery && (
                <button
                  onClick={() => handleGlobalSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Bouton filtres */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3 py-2 border rounded-lg flex items-center gap-2 ${
              showFilters ? 'bg-blue-50 border-blue-300 text-blue-700' : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filtres
            {table.filters.length > 0 && (
              <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                {table.filters.length}
              </span>
            )}
          </button>

          {/* Stats */}
          <div className="text-sm text-gray-600">
            {table.filteredItemsCount} / {table.totalItems} éléments
          </div>
        </div>
      </div>

      {/* Actions groupées */}
      {selectable && table.isSomeSelected && bulkActions.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between">
          <div className="text-sm font-medium text-blue-900">
            {table.getSelectedCount()} élément(s) sélectionné(s)
          </div>
          <div className="flex items-center gap-2">
            {bulkActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleBulkAction(action)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 ${
                  action.variant === 'danger'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : action.variant === 'primary'
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-gray-600 hover:bg-gray-700 text-white'
                }`}
              >
                {action.icon}
                {action.label}
              </button>
            ))}
            <button
              onClick={table.clearSelection}
              className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Filtres actifs */}
      {table.filters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {table.filters.map((filter, index) => (
            <div
              key={index}
              className="bg-gray-100 border border-gray-300 rounded-lg px-3 py-1 flex items-center gap-2 text-sm"
            >
              <span className="font-medium">{String(filter.column)}:</span>
              <span>{filter.operator}</span>
              <span className="text-gray-600">{String(filter.value)}</span>
              <button
                onClick={() => table.removeFilter(index)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <button
            onClick={table.clearFilters}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Effacer tout
          </button>
        </div>
      )}

      {/* Tableau */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {/* Checkbox de sélection */}
              {selectable && (
                <th className="w-12 px-4 py-3">
                  <button
                    onClick={table.toggleAll}
                    className="flex items-center justify-center"
                  >
                    {getCheckboxIcon()}
                  </button>
                </th>
              )}

              {/* Colonnes */}
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  style={{ width: column.width }}
                >
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => column.sortable !== false && table.requestSort(column.key)}
                      className={`flex items-center ${
                        column.sortable !== false ? 'cursor-pointer hover:text-gray-700' : ''
                      }`}
                      disabled={column.sortable === false}
                    >
                      {column.label}
                      {getSortIcon(column)}
                    </button>
                  </div>
                  
                  {/* Recherche par colonne */}
                  {column.filterable !== false && (
                    <div className="mt-2">
                      <input
                        type="text"
                        value={columnSearches[column.key as string] || ''}
                        onChange={(e) => handleColumnSearch(column.key, e.target.value)}
                        placeholder="Filtrer..."
                        className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  )}
                </th>
              ))}

              {/* Actions */}
              {actions.length > 0 && (
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-200">
            {table.displayedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0)}
                  className="px-6 py-8 text-center text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.displayedData.map((item) => {
                const itemId = getId(item);
                const isItemSelected = table.isSelected(itemId);

                return (
                  <tr
                    key={String(itemId)}
                    className={`hover:bg-gray-50 ${isItemSelected ? 'bg-blue-50' : ''}`}
                  >
                    {/* Checkbox */}
                    {selectable && (
                      <td className="px-4 py-4">
                        <button
                          onClick={() => table.toggleSelection(item)}
                          className="flex items-center justify-center"
                        >
                          {isItemSelected ? (
                            <CheckSquare className="w-5 h-5 text-blue-600" />
                          ) : (
                            <Square className="w-5 h-5 text-gray-400" />
                          )}
                        </button>
                      </td>
                    )}

                    {/* Données */}
                    {columns.map((column) => (
                      <td key={String(column.key)} className="px-6 py-4 whitespace-nowrap">
                        {column.render
                          ? column.render(item[column.key], item)
                          : String(item[column.key] || '')}
                      </td>
                    ))}

                    {/* Actions */}
                    {actions.length > 0 && (
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          {actions.map((action, index) => {
                            if (action.show && !action.show(item)) {
                              return null;
                            }

                            return (
                              <button
                                key={index}
                                onClick={() => action.onClick(item)}
                                className={`p-2 rounded hover:bg-gray-100 ${
                                  action.variant === 'danger'
                                    ? 'text-red-600 hover:bg-red-50'
                                    : action.variant === 'primary'
                                    ? 'text-blue-600 hover:bg-blue-50'
                                    : 'text-gray-600'
                                }`}
                                title={action.label}
                              >
                                {action.icon}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {table.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Page {table.currentPage} sur {table.totalPages}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={table.previousPage}
              disabled={!table.canGoPrevious}
              className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Précédent
            </button>
            <button
              onClick={table.nextPage}
              disabled={!table.canGoNext}
              className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Suivant
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
