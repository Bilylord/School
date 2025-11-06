import React from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { MonthlyPayment, Teacher, Employee } from '@/types';
import { formatMonthYear, formatCurrencyHTG, getPaymentMethodLabel } from '@/utils/payment.utils';
import { formatDate } from '@/utils/formatters';
import { Calendar, CreditCard, FileText } from 'lucide-react';

interface PaymentHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  person: Teacher | Employee;
  payments: MonthlyPayment[];
}

export const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({
  isOpen,
  onClose,
  person,
  payments,
}) => {
  const personName = `${person.first_name} ${person.last_name}`;
  const currentYear = new Date().getFullYear();
  const totalThisYear = payments
    .filter(p => p.year === currentYear)
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Historique des paiements - ${personName}`}
      size="lg"
      footer={
        <Button variant="ghost" onClick={onClose}>
          Fermer
        </Button>
      }
    >
      <div className="space-y-4">
        {payments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <FileText size={48} className="mx-auto mb-3 opacity-50" />
            <p>Aucun paiement enregistré</p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 mb-2">
                        {formatMonthYear(payment.month, payment.year)}
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} />
                          <span>Payé le {formatDate(payment.payment_date)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CreditCard size={14} />
                          <span>{getPaymentMethodLabel(payment.payment_method)}</span>
                        </div>
                        {payment.notes && (
                          <div className="flex items-start gap-2 mt-2">
                            <FileText size={14} className="mt-0.5" />
                            <span className="text-xs italic">{payment.notes}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">
                        {formatCurrencyHTG(payment.amount)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4">
              <div className="flex items-center justify-between bg-blue-50 rounded-lg p-4">
                <div className="font-semibold text-gray-900">
                  Total payé en {currentYear}
                </div>
                <div className="text-xl font-bold text-blue-600">
                  {formatCurrencyHTG(totalThisYear)}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
