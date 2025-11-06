import React from 'react';
import { TableAdvanced, TableColumn, TableAction, BulkAction } from './TableAdvanced';
import { MobileCard, MobileCardField, MobileCardAction } from './MobileCard';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { SortConfig } from '@/hooks/useTableSort';

export interface ResponsiveTableProps<T> {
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
  
  // Configuration mobile
  mobileConfig?: {
    primaryFields?: (keyof T)[];
    secondaryFields?: (keyof T)[];
    imageField?: keyof T;
    badgeRender?: (item: T) => React.ReactNode;
  };
}

/**
 * Composant de tableau responsive qui bascule automatiquement
 * entre mode table (desktop) et mode cards (mobile)
 */
export function ResponsiveTable<T>({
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
  mobileConfig,
}: ResponsiveTableProps<T>) {
  const isMobile = useIsMobile();

  // Mode desktop : utiliser TableAdvanced
  if (!isMobile) {
    return (
      <TableAdvanced
        data={data}
        columns={columns}
        actions={actions}
        bulkActions={bulkActions}
        getId={getId}
        itemsPerPage={itemsPerPage}
        initialSort={initialSort}
        selectable={selectable}
        searchable={searchable}
        emptyMessage={emptyMessage}
        className={className}
      />
    );
  }

  // Mode mobile : utiliser MobileCard
  return (
    <MobileView
      data={data}
      columns={columns}
      actions={actions}
      bulkActions={bulkActions}
      getId={getId}
      itemsPerPage={itemsPerPage}
      searchable={searchable}
      selectable={selectable}
      emptyMessage={emptyMessage}
      mobileConfig={mobileConfig}
    />
  );
}

// Composant pour la vue mobile
interface MobileViewProps<T> extends ResponsiveTableProps<T> {}

function MobileView<T>({
  data,
  columns,
  actions = [],
  bulkActions = [],
  getId,
  searchable,
  selectable,
  emptyMessage,
  mobileConfig,
}: MobileViewProps<T>) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedIds, setSelectedIds] = React.useState<Set<number | string>>(new Set());

  // Filtrer les données selon la recherche
  const filteredData = React.useMemo(() => {
    if (!searchQuery.trim()) return data;

    const query = searchQuery.toLowerCase();
    return data.filter(item => {
      return columns.some(column => {
        const value = item[column.key];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(query);
      });
    });
  }, [data, searchQuery, columns]);

  // Convertir les actions en format MobileCard
  const convertActions = (item: T): MobileCardAction[] => {
    return actions
      .filter(action => !action.show || action.show(item))
      .map(action => ({
        label: action.label,
        icon: action.icon,
        onClick: () => action.onClick(item),
        variant: action.variant,
      }));
  };

  // Convertir les données en champs pour MobileCard
  const getCardFields = (item: T): MobileCardField[] => {
    const primaryFields = mobileConfig?.primaryFields || [];
    const secondaryFields = mobileConfig?.secondaryFields || [];

    return columns
      .filter(col => col.key !== mobileConfig?.imageField)
      .map(column => ({
        label: column.label,
        value: column.render
          ? column.render(item[column.key], item)
          : String(item[column.key] || ''),
        primary: primaryFields.includes(column.key),
        secondary: secondaryFields.includes(column.key),
      }));
  };

  // Gérer la sélection
  const toggleSelection = (id: number | string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Obtenir les éléments sélectionnés
  const selectedItems = React.useMemo(() => {
    return data.filter(item => selectedIds.has(getId(item)));
  }, [data, selectedIds, getId]);

  // Exécuter une action groupée
  const handleBulkAction = async (action: BulkAction<T>) => {
    if (action.confirmMessage) {
      if (!confirm(action.confirmMessage)) {
        return;
      }
    }
    
    await action.onClick(selectedItems);
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-4">
      {/* Barre de recherche */}
      {searchable && (
        <div className="sticky top-0 z-10 bg-white pb-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher..."
            className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      )}

      {/* Actions groupées */}
      {selectable && selectedIds.size > 0 && bulkActions.length > 0 && (
        <div className="sticky top-14 z-10 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="text-sm font-medium text-blue-900 mb-2">
            {selectedIds.size} élément(s) sélectionné(s)
          </div>
          <div className="flex flex-wrap gap-2">
            {bulkActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleBulkAction(action)}
                className={`flex-1 min-w-[120px] px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${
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
              onClick={() => setSelectedIds(new Set())}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Liste de cartes */}
      <div className="space-y-3">
        {filteredData.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            {emptyMessage}
          </div>
        ) : (
          filteredData.map(item => {
            const itemId = getId(item);
            const isSelected = selectedIds.has(itemId);
            const imageField = mobileConfig?.imageField;
            const imageUrl = imageField ? String(item[imageField] || '') : undefined;

            return (
              <MobileCard
                key={String(itemId)}
                fields={getCardFields(item)}
                actions={convertActions(item)}
                image={imageUrl}
                badge={mobileConfig?.badgeRender?.(item)}
                selected={isSelected}
                onSelect={selectable ? () => toggleSelection(itemId) : undefined}
              />
            );
          })
        )}
      </div>

      {/* Stats */}
      <div className="text-center text-sm text-gray-600 py-4">
        {filteredData.length} / {data.length} éléments
      </div>
    </div>
  );
}
