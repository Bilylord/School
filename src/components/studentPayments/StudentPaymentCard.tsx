import React from 'react';
import { StudentPaymentStatus } from '@/types';
import { PaymentBadgeVersement } from './PaymentBadgeVersement';
import { Button } from '@/components/common/Button';
import { formatCurrencyHTG } from '@/utils/payment.utils';
import { getClassBadgeColor } from '@/utils/studentPayment.utils';

interface StudentPaymentCardProps {
  status: StudentPaymentStatus;
  onRecordPayment: () => void;
  onViewDetails: () => void;
}

export const StudentPaymentCard: React.FC<StudentPaymentCardProps> = ({
  status,
  onRecordPayment,
  onViewDetails,
}) => {
  const { student, paymentPlan, paidAmount, totalAmount, progress } = status;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-blue-600 font-semibold text-sm">
            {student.first_name[0]}{student.last_name[0]}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-800 truncate">
            {student.first_name} {student.last_name}
          </div>
          <div className="text-sm text-gray-500 truncate">
            Code NISU: {student.nisu_code}
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getClassBadgeColor(student.class)}`}>
          {student.class}
        </span>
      </div>

      {/* Versements */}
      <div className="flex gap-2 mb-3">
        {paymentPlan.payments.map((payment) => (
          <div key={payment.number} className="flex-1">
            <PaymentBadgeVersement payment={payment} size="sm" />
          </div>
        ))}
      </div>

      {/* Progression */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-600 mb-1">
          <span>{formatCurrencyHTG(paidAmount)} / {formatCurrencyHTG(totalAmount)}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={onRecordPayment}
          className="flex-1"
        >
          Enregistrer paiement
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onViewDetails}
        >
          Détails
        </Button>
      </div>
    </div>
  );
};
