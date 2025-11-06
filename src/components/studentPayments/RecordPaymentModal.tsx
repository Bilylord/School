import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Button } from '@/components/common/Button';
import { StudentPaymentStatus } from '@/types';
import { formatCurrencyHTG, PAYMENT_METHODS, getTodayDate } from '@/utils/payment.utils';
import { formatPaymentNumber } from '@/utils/studentPayment.utils';
import { PaymentBadgeVersement } from './PaymentBadgeVersement';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentStatus: StudentPaymentStatus;
  onConfirm: (data: {
    paymentNumber: 1 | 2 | 3;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    receiptNumber: string;
    notes: string;
    isPartial: boolean;
  }) => void;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  studentStatus,
  onConfirm,
}) => {
  const { student, schoolYear, paymentPlan } = studentStatus;

  // Trouver le premier versement non payé par défaut
  const firstUnpaidPayment = paymentPlan.payments.find(p => !p.isPaid);
  const defaultPaymentNumber = firstUnpaidPayment?.number || 1;

  const [selectedPaymentNumber, setSelectedPaymentNumber] = useState<1 | 2 | 3>(defaultPaymentNumber);
  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(getTodayDate());
  const [paymentMethod, setPaymentMethod] = useState('especes');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [notes, setNotes] = useState('');

  const selectedPayment = paymentPlan.payments.find(p => p.number === selectedPaymentNumber);

  // Pré-remplir le montant quand on change de versement
  useEffect(() => {
    if (selectedPayment && !amount) {
      setAmount(selectedPayment.expectedAmount.toString());
    }
  }, [selectedPaymentNumber, selectedPayment, amount]);

  const handleSubmit = () => {
    const amountNum = parseFloat(amount);
    const expectedAmount = selectedPayment?.expectedAmount || 0;
    
    onConfirm({
      paymentNumber: selectedPaymentNumber,
      amount: amountNum,
      paymentDate,
      paymentMethod,
      receiptNumber,
      notes,
      isPartial: amountNum < expectedAmount,
    });
    
    // Reset form
    setAmount('');
    setPaymentDate(getTodayDate());
    setPaymentMethod('especes');
    setReceiptNumber('');
    setNotes('');
  };

  const studentName = `${student.first_name} ${student.last_name}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Enregistrer un paiement - ${studentName}`}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            Enregistrer le paiement
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Informations de l'élève */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center">
              <span className="text-blue-700 font-semibold">
                {student.first_name[0]}{student.last_name[0]}
              </span>
            </div>
            <div>
              <div className="font-semibold text-gray-900">{studentName}</div>
              <div className="text-sm text-gray-600">
                {student.class} • Code NISU: {student.nisu_code}
              </div>
            </div>
          </div>
          <div className="text-sm text-blue-600 font-medium">
            Année scolaire: {schoolYear}
          </div>
        </div>

        {/* Sélection du versement */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Sélectionner le versement à payer *
          </label>
          <div className="space-y-2">
            {paymentPlan.payments.map((payment) => (
              <label
                key={payment.number}
                className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                  selectedPaymentNumber === payment.number
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={payment.number}
                  checked={selectedPaymentNumber === payment.number}
                  onChange={() => setSelectedPaymentNumber(payment.number)}
                  className="w-4 h-4 text-blue-600"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">
                      {formatPaymentNumber(payment.number)} Versement
                    </span>
                    <span className="text-sm text-gray-600">
                      ({payment.period})
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    Montant: {formatCurrencyHTG(payment.expectedAmount)}
                  </div>
                </div>
                <PaymentBadgeVersement payment={payment} size="sm" />
              </label>
            ))}
          </div>
        </div>

        {/* Détails du paiement */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Montant payé *"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="10000"
          />

          <Input
            label="Date du paiement *"
            type="date"
            value={paymentDate}
            onChange={(e) => setPaymentDate(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Méthode de paiement *"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            options={PAYMENT_METHODS}
          />

          <Input
            label="Numéro de reçu"
            value={receiptNumber}
            onChange={(e) => setReceiptNumber(e.target.value)}
            placeholder="R-2024-0001"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes (optionnel)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Ajouter des notes..."
          />
        </div>

        {/* Avertissement paiement partiel */}
        {selectedPayment && parseFloat(amount) > 0 && parseFloat(amount) < selectedPayment.expectedAmount && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <div className="text-orange-600 font-semibold text-sm">⚠️ Paiement partiel</div>
            </div>
            <div className="text-sm text-orange-700 mt-1">
              Le montant payé ({formatCurrencyHTG(parseFloat(amount))}) est inférieur au montant attendu ({formatCurrencyHTG(selectedPayment.expectedAmount)}).
              Ce versement sera marqué comme "Paiement partiel".
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
