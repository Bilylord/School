import React, { useRef } from 'react';
import { ChevronRight, MoreVertical } from 'lucide-react';
import { useSwipeElement } from '@/hooks/useSwipe';

export interface MobileCardField {
  label: string;
  value: React.ReactNode;
  primary?: boolean;
  secondary?: boolean;
}

export interface MobileCardAction {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

export interface MobileCardProps {
  fields: MobileCardField[];
  actions?: MobileCardAction[];
  onClick?: () => void;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  selected?: boolean;
  onSelect?: () => void;
  image?: string;
  badge?: React.ReactNode;
  className?: string;
}

export const MobileCard: React.FC<MobileCardProps> = ({
  fields,
  actions = [],
  onClick,
  onSwipeLeft,
  onSwipeRight,
  selected = false,
  onSelect,
  image,
  badge,
  className = '',
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [showActions, setShowActions] = React.useState(false);

  // Gérer les swipes
  useSwipeElement(
    cardRef,
    {
      onSwipeLeft: () => {
        if (onSwipeLeft) {
          onSwipeLeft();
        } else if (actions.length > 0) {
          setShowActions(true);
        }
      },
      onSwipeRight: () => {
        if (onSwipeRight) {
          onSwipeRight();
        } else {
          setShowActions(false);
        }
      },
    },
    { threshold: 50 }
  );

  // Champs primaires et secondaires
  const primaryFields = fields.filter(f => f.primary);
  const secondaryFields = fields.filter(f => f.secondary);
  const otherFields = fields.filter(f => !f.primary && !f.secondary);

  return (
    <div
      ref={cardRef}
      className={`relative bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden ${
        selected ? 'ring-2 ring-blue-500' : ''
      } ${className}`}
    >
      {/* Barre d'actions (révélée par swipe) */}
      {showActions && actions.length > 0 && (
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-end px-4 z-10">
          <div className="flex gap-2">
            {actions.slice(0, 3).map((action, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  action.onClick();
                  setShowActions(false);
                }}
                className={`p-3 rounded-full text-white ${
                  action.variant === 'danger'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-white/20 hover:bg-white/30'
                }`}
                title={action.label}
              >
                {action.icon}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Contenu de la carte */}
      <div
        onClick={onClick}
        className={`relative ${onClick ? 'cursor-pointer active:bg-gray-50' : ''}`}
      >
        <div className="p-4">
          <div className="flex items-start gap-3">
            {/* Checkbox de sélection */}
            {onSelect && (
              <div className="flex-shrink-0 pt-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect();
                  }}
                  className="w-6 h-6 rounded border-2 border-gray-300 flex items-center justify-center active:bg-gray-100"
                >
                  {selected && (
                    <div className="w-4 h-4 bg-blue-600 rounded-sm"></div>
                  )}
                </button>
              </div>
            )}

            {/* Image */}
            {image && (
              <div className="flex-shrink-0">
                <img
                  src={image}
                  alt=""
                  className="w-12 h-12 rounded-full object-cover"
                />
              </div>
            )}

            {/* Contenu principal */}
            <div className="flex-1 min-w-0">
              {/* Champs primaires (titre) */}
              {primaryFields.length > 0 && (
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex-1">
                    {primaryFields.map((field, index) => (
                      <div key={index} className="font-semibold text-gray-900 truncate">
                        {field.value}
                      </div>
                    ))}
                  </div>
                  {badge && <div className="flex-shrink-0">{badge}</div>}
                </div>
              )}

              {/* Champs secondaires (sous-titre) */}
              {secondaryFields.length > 0 && (
                <div className="text-sm text-gray-600 mb-2">
                  {secondaryFields.map((field, index) => (
                    <div key={index} className="truncate">
                      {field.value}
                    </div>
                  ))}
                </div>
              )}

              {/* Autres champs */}
              {otherFields.length > 0 && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {otherFields.map((field, index) => (
                    <div key={index}>
                      <div className="text-gray-500 text-xs">{field.label}</div>
                      <div className="text-gray-900 font-medium truncate">
                        {field.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Icône chevron ou menu */}
            <div className="flex-shrink-0">
              {actions.length > 0 ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowActions(!showActions);
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 active:bg-gray-100 rounded"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>
              ) : onClick ? (
                <ChevronRight className="w-5 h-5 text-gray-400" />
              ) : null}
            </div>
          </div>
        </div>

        {/* Menu d'actions (si affiché) */}
        {showActions && actions.length > 0 && (
          <div className="border-t border-gray-200 bg-gray-50 p-2">
            <div className="flex flex-wrap gap-2">
              {actions.map((action, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    action.onClick();
                    setShowActions(false);
                  }}
                  className={`flex-1 min-w-[100px] px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${
                    action.variant === 'danger'
                      ? 'bg-red-600 text-white active:bg-red-700'
                      : action.variant === 'primary'
                      ? 'bg-blue-600 text-white active:bg-blue-700'
                      : 'bg-gray-200 text-gray-700 active:bg-gray-300'
                  }`}
                >
                  {action.icon}
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Indicateur de swipe */}
      {(onSwipeLeft || onSwipeRight || actions.length > 0) && (
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-1">
          <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
          <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
          <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
        </div>
      )}
    </div>
  );
};
