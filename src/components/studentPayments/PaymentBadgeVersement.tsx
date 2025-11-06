import React from 'react';
import { Check, X, Clock } from 'lucide-react';
import { PaymentInfo } from '@/types';
import { formatPaymentNumber } from '@/utils/studentPayment.utils';
import { formatDate } from '@/utils/formatters';

interface PaymentBadgeVersementProps {
  payment: PaymentInfo;
  size?: 'sm' | 'md' | 'lg';
}

export const PaymentBadgeVersement: React.FC<PaymentBadgeVersementProps> = ({ payment, size = 'md' }) => {
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-3 text-base',
  };

  if (payment.isPaid) {
    return (
      <div className={`flex items-center gap-2 bg-green-100 rounded-lg ${sizeClasses[size]}`}>
        <span className="text-green-700 font-semibold">
          {formatPaymentNumber(payment.number)}
        </span>
        <Check size={size === 'sm' ? 12 : 14} className="text-green-600" />
        {size !== 'sm' && payment.paymentDate && (
          <span className="text-xs text-green-600">
            {formatDate(payment.paymentDate)}
          </span>
        )}
      </div>
    );
  }

  // Déterminer si en attente ou en retard (logique simplifiée)
  const isLate = false; // TODO: Implémenter la logique de date d'échéance

  if (isLate) {
    return (
      <div className={`flex items-center gap-2 bg-red-100 rounded-lg ${sizeClasses[size]}`}>
        <span className="text-red-700 font-semibold">
          {formatPaymentNumber(payment.number)}
        </span>
        <X size={size === 'sm' ? 12 : 14} className="text-red-600" />
        {size !== 'sm' && (
          <span className="text-xs text-red-600">En retard</span>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 bg-orange-100 rounded-lg ${sizeClasses[size]}`}>
      <span className="text-orange-700 font-semibold">
        {formatPaymentNumber(payment.number)}
      </span>
      <Clock size={size === 'sm' ? 12 : 14} className="text-orange-600" />
      {size !== 'sm' && (
        <span className="text-xs text-orange-600">En attente</span>
      )}
    </div>
  );
};
