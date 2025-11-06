import React, { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Button } from '@/components/common/Button';
import { Teacher, Employee } from '@/types';
import { formatMonthYear, PAYMENT_METHODS, getTodayDate, formatCurrencyHTG } from '@/utils/payment.utils';

interface MarkAsPaidModalProps {
  isOpen: boolean;
  onClose: () => void;
  person: Teacher | Employee;
  personType: 'teacher' | 'employee';
  month: number;
  year: number;
  onConfirm: (data: {
    amount: number;
    payment_date: string;
    payment_method: string;
    notes: string;
  }) => void;
}

export const MarkAsPaidModal: React.FC<MarkAsPaidModalProps> = ({
  isOpen,
  onClose,
  person,
  personType,
  month,
  year,
  onConfirm,
}) => {
  const [amount, setAmount] = useState(person.salary.toString());
  const [paymentDate, setPaymentDate] = useState(getTodayDate());
  const [paymentMethod, setPaymentMethod] = useState('especes');
  const [notes, setNotes] = useState('');

  const handleSubmit = () => {
    onConfirm({
      amount: parseFloat(amount),
      payment_date: paymentDate,
      payment_method: paymentMethod,
      notes,
    });
    onClose();
  };

  const personName = `${person.first_name} ${person.last_name}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Paiement - ${personName}`}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            Confirmer le paiement
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-sm text-blue-600 font-medium">
            Paiement de {formatMonthYear(month, year)}
          </div>
          <div className="text-xs text-blue-500 mt-1">
            Salaire de base : {formatCurrencyHTG(person.salary)}
          </div>
        </div>

        <Input
          label="Montant à payer *"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="25000"
        />

        <Input
          label="Date du paiement *"
          type="date"
          value={paymentDate}
          onChange={(e) => setPaymentDate(e.target.value)}
        />

        <Select
          label="Méthode de paiement *"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          options={PAYMENT_METHODS}
        />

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
      </div>
    </Modal>
  );
};
