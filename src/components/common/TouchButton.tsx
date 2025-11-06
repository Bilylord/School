import React from 'react';
import { useIsTouchDevice } from '@/hooks/useMediaQuery';

export interface TouchButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  loading?: boolean;
}

/**
 * Bouton optimisé pour les appareils tactiles
 * - Taille minimale de 44x44px (recommandation Apple/Google)
 * - Feedback visuel au touch
 * - Espacement adapté
 */
export const TouchButton: React.FC<TouchButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  fullWidth = false,
  loading = false,
  className = '',
  disabled,
  ...props
}) => {
  const isTouch = useIsTouchDevice();

  // Classes de base
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  // Classes de variante
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 focus:ring-blue-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 active:bg-gray-400 focus:ring-gray-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus:ring-red-500',
    ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 active:bg-gray-200 focus:ring-gray-500',
  };

  // Classes de taille (optimisées pour touch)
  const sizeClasses = {
    sm: isTouch ? 'min-h-[44px] px-4 py-2 text-sm gap-2' : 'px-3 py-1.5 text-sm gap-1.5',
    md: isTouch ? 'min-h-[48px] px-5 py-3 text-base gap-2' : 'px-4 py-2 text-base gap-2',
    lg: isTouch ? 'min-h-[52px] px-6 py-3.5 text-lg gap-3' : 'px-5 py-2.5 text-lg gap-2.5',
  };

  // Classes de largeur
  const widthClasses = fullWidth ? 'w-full' : '';

  // Effet de touch (plus prononcé sur mobile)
  const touchClasses = isTouch ? 'active:scale-95 touch-manipulation' : '';

  return (
    <button
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${widthClasses}
        ${touchClasses}
        ${className}
      `}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      
      {!loading && icon && iconPosition === 'left' && icon}
      
      {children && <span>{children}</span>}
      
      {!loading && icon && iconPosition === 'right' && icon}
    </button>
  );
};

/**
 * Bouton icône optimisé pour touch
 */
export interface TouchIconButtonProps extends Omit<TouchButtonProps, 'icon' | 'iconPosition'> {
  icon: React.ReactNode;
  label: string; // Pour l'accessibilité
}

export const TouchIconButton: React.FC<TouchIconButtonProps> = ({
  icon,
  label,
  size = 'md',
  className = '',
  ...props
}) => {
  const isTouch = useIsTouchDevice();

  // Tailles minimales pour touch
  const sizeClasses = {
    sm: isTouch ? 'min-w-[44px] min-h-[44px] p-2' : 'w-8 h-8 p-1.5',
    md: isTouch ? 'min-w-[48px] min-h-[48px] p-2.5' : 'w-10 h-10 p-2',
    lg: isTouch ? 'min-w-[52px] min-h-[52px] p-3' : 'w-12 h-12 p-2.5',
  };

  return (
    <TouchButton
      {...props}
      size={size}
      className={`${sizeClasses[size]} ${className}`}
      aria-label={label}
      title={label}
    >
      {icon}
    </TouchButton>
  );
};

/**
 * Groupe de boutons avec espacement adapté au touch
 */
export interface TouchButtonGroupProps {
  children: React.ReactNode;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const TouchButtonGroup: React.FC<TouchButtonGroupProps> = ({
  children,
  orientation = 'horizontal',
  className = '',
}) => {
  const isTouch = useIsTouchDevice();

  // Espacement adapté au touch
  const spacing = isTouch ? 'gap-3' : 'gap-2';
  const direction = orientation === 'horizontal' ? 'flex-row' : 'flex-col';

  return (
    <div className={`flex ${direction} ${spacing} ${className}`}>
      {children}
    </div>
  );
};

/**
 * Bouton flottant (FAB) optimisé pour mobile
 */
export interface TouchFABProps extends Omit<TouchButtonProps, 'size'> {
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
}

export const TouchFAB: React.FC<TouchFABProps> = ({
  children,
  icon,
  position = 'bottom-right',
  className = '',
  ...props
}) => {
  const positionClasses = {
    'bottom-right': 'fixed bottom-6 right-6',
    'bottom-left': 'fixed bottom-6 left-6',
    'bottom-center': 'fixed bottom-6 left-1/2 -translate-x-1/2',
  };

  return (
    <TouchButton
      {...props}
      size="lg"
      className={`
        ${positionClasses[position]}
        rounded-full shadow-lg hover:shadow-xl
        min-w-[56px] min-h-[56px]
        ${className}
      `}
    >
      {icon || children}
    </TouchButton>
  );
};
