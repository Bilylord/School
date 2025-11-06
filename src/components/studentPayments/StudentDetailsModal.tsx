import React from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { StudentPaymentStatus, StudentPayment } from '@/types';
import { formatCurrencyHTG, getPaymentMethodLabel } from '@/utils/payment.utils';
import { formatPaymentNumber } from '@/utils/studentPayment.utils';
import { formatDate } from '@/utils/formatters';
import { PaymentBadgeVersement } from './PaymentBadgeVersement';

interface StudentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentStatus: StudentPaymentStatus;
  payments: StudentPayment[];
}

export const StudentDetailsModal: React.FC<StudentDetailsModalProps> = ({
  isOpen,
  onClose,
  studentStatus,
  payments,
}) => {
  const { student, schoolYear, totalAmount, paidAmount, paymentPlan, progress } = studentStatus;
  const remaining = totalAmount - paidAmount;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Détails - ${student.first_name} ${student.last_name}`}
      size="lg"
      footer={
        <Button variant="ghost" onClick={onClose}>
          Fermer
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Section 1: Informations générales */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Informations générales</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-600">Classe:</span>
              <span className="ml-2 font-medium">{student.class}</span>
            </div>
            <div>
              <span className="text-gray-600">Code NISU:</span>
              <span className="ml-2 font-medium">{student.nisu_code}</span>
            </div>
            <div>
              <span className="text-gray-600">Téléphone:</span>
              <span className="ml-2 font-medium">{student.guardian_phone || 'N/A'}</span>
            </div>
            <div>
              <span className="text-gray-600">Année scolaire:</span>
              <span className="ml-2 font-medium">{schoolYear}</span>
            </div>
          </div>
        </div>

        {/* Section 2: Résumé des paiements */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Résumé des paiements</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Montant total annuel:</span>
              <span className="font-semibold">{formatCurrencyHTG(totalAmount)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Montant déjà payé:</span>
              <span className="font-semibold text-green-600">{formatCurrencyHTG(paidAmount)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Reste à payer:</span>
              <span className="font-semibold text-orange-600">{formatCurrencyHTG(remaining)}</span>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Progression</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Détail des versements */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Détail des versements</h3>
          <div className="space-y-3">
            {paymentPlan.payments.map((payment) => (
              <div
                key={payment.number}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-semibold text-gray-900">
                      {formatPaymentNumber(payment.number)} Versement
                    </div>
                    <div className="text-sm text-gray-600">{payment.period}</div>
                  </div>
                  <PaymentBadgeVersement payment={payment} size="sm" />
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  Montant: {formatCurrencyHTG(payment.expectedAmount)}
                </div>
                {payment.isPaid && (
                  <div className="bg-green-50 rounded p-2 text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payé le:</span>
                      <span className="font-medium">{payment.paymentDate && formatDate(payment.paymentDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Montant payé:</span>
                      <span className="font-medium">{formatCurrencyHTG(payment.amountPaid || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Méthode:</span>
                      <span className="font-medium">{getPaymentMethodLabel(payment.method)}</span>
                    </div>
                    {payment.receiptNumber && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Reçu:</span>
                        <span className="font-medium">{payment.receiptNumber}</span>
                      </div>
                    )}
                    {payment.notes && (
                      <div className="mt-2 pt-2 border-t border-green-200">
                        <span className="text-gray-600">Notes:</span>
                        <p className="text-gray-700 italic mt-1">{payment.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Historique complet */}
        {payments.length > 0 && (
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Historique complet</h3>
            <div className="space-y-2">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm"
                >
                  <div>
                    <div className="font-medium">
                      {formatPaymentNumber(payment.payment_number)} Versement
                    </div>
                    <div className="text-gray-600">
                      {formatDate(payment.payment_date)} • {getPaymentMethodLabel(payment.payment_method)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-green-600">
                      {formatCurrencyHTG(payment.amount)}
                    </div>
                    {payment.receipt_number && (
                      <div className="text-xs text-gray-500">{payment.receipt_number}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
