import React from 'react';
import { Check, X } from 'lucide-react';
import { formatDate } from '@/utils/formatters';

interface PaymentBadgeProps {
  isPaid: boolean;
  paymentDate?: string;
}

export const PaymentBadge: React.FC<PaymentBadgeProps> = ({ isPaid, paymentDate }) => {
  if (isPaid && paymentDate) {
    return (
      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
        <Check size={14} />
        Payé le {formatDate(paymentDate)}
      </span>
    );
  }

  return (
    <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
      <X size={14} />
      Non payé
    </span>
  );
};
