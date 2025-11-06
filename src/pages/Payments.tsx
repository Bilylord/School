import React, { useEffect, useState } from 'react';
import { DollarSign, Users, TrendingUp, Calendar, History, CheckCircle, Search } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Select } from '@/components/common/Select';
import { StatsCard } from '@/components/payments/StatsCard';
import { PaymentBadge } from '@/components/payments/PaymentBadge';
import { MarkAsPaidModal } from '@/components/payments/MarkAsPaidModal';
import { PaymentHistoryModal } from '@/components/payments/PaymentHistoryModal';
import { PaymentStatus, Teacher, Employee, MonthlyPayment } from '@/types';
import { db } from '@/services/database.service';
import {
  getCurrentMonthYear,
  getMonthName,
  formatMonthYear,
  formatCurrencyHTG,
  MONTH_NAMES,
  getYearOptions,
  getProgressColor,
} from '@/utils/payment.utils';
import { getFullName } from '@/utils/formatters';

type TabType = 'teachers' | 'employees';
type FilterType = 'all' | 'paid' | 'unpaid';

export const Payments: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('teachers');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthYear().month);
  const [selectedYear, setSelectedYear] = useState(getCurrentMonthYear().year);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterType>('all');

  const [teacherPayments, setTeacherPayments] = useState<PaymentStatus[]>([]);
  const [employeePayments, setEmployeePayments] = useState<PaymentStatus[]>([]);
  const [stats, setStats] = useState({
    totalToPay: 0,
    totalPaid: 0,
    remaining: 0,
    paidCount: 0,
    totalCount: 0,
    percentage: 0,
  });

  const [isMarkAsPaidModalOpen, setIsMarkAsPaidModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Teacher | Employee | null>(null);
  const [selectedPersonType, setSelectedPersonType] = useState<'teacher' | 'employee'>('teacher');
  const [paymentHistory, setPaymentHistory] = useState<MonthlyPayment[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, [selectedMonth, selectedYear]);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const [teachers, employees, monthlyStats] = await Promise.all([
        db.getMonthlyPayments(selectedYear, selectedMonth, 'teacher'),
        db.getMonthlyPayments(selectedYear, selectedMonth, 'employee'),
        db.getMonthlyStats(selectedYear, selectedMonth),
      ]);

      setTeacherPayments(teachers);
      setEmployeePayments(employees);
      setStats(monthlyStats);
    } catch (error) {
      console.error('Erreur lors du chargement des paiements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsPaid = (person: Teacher | Employee, personType: 'teacher' | 'employee') => {
    setSelectedPerson(person);
    setSelectedPersonType(personType);
    setIsMarkAsPaidModalOpen(true);
  };

  const handleConfirmPayment = async (data: {
    amount: number;
    payment_date: string;
    payment_method: string;
    notes: string;
  }) => {
    if (!selectedPerson) return;

    try {
      await db.markAsPaid({
        person_type: selectedPersonType,
        person_id: selectedPerson.id!,
        year: selectedYear,
        month: selectedMonth,
        amount: data.amount,
        payment_date: data.payment_date,
        payment_method: data.payment_method as any,
        notes: data.notes,
        is_paid: true,
      });

      // Recharger les données
      await loadPayments();

      // Message de succès (vous pouvez ajouter un toast ici)
      alert(`✅ Paiement de ${getFullName(selectedPerson.first_name, selectedPerson.last_name)} enregistré pour ${formatMonthYear(selectedMonth, selectedYear)}`);
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement du paiement:', error);
      alert('❌ Erreur lors de l\'enregistrement du paiement');
    }
  };

  const handleViewHistory = async (person: Teacher | Employee, personType: 'teacher' | 'employee') => {
    setSelectedPerson(person);
    setSelectedPersonType(personType);
    
    try {
      const history = await db.getPaymentHistory(personType, person.id!);
      setPaymentHistory(history);
      setIsHistoryModalOpen(true);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error);
    }
  };

  const handleCurrentMonth = () => {
    const current = getCurrentMonthYear();
    setSelectedMonth(current.month);
    setSelectedYear(current.year);
  };

  const currentPayments = activeTab === 'teachers' ? teacherPayments : employeePayments;

  // Filtrer les paiements
  const filteredPayments = currentPayments.filter(status => {
    // Filtre par recherche
    const personName = getFullName(status.person.first_name, status.person.last_name).toLowerCase();
    const matchesSearch = personName.includes(searchQuery.toLowerCase());

    // Filtre par statut
    const matchesFilter =
      filterStatus === 'all' ||
      (filterStatus === 'paid' && status.isPaid) ||
      (filterStatus === 'unpaid' && !status.isPaid);

    return matchesSearch && matchesFilter;
  });

  const monthOptions = MONTH_NAMES.map((name, index) => ({
    value: (index + 1).toString(),
    label: name,
  }));

  const yearOptions = getYearOptions().map(year => ({
    value: year.toString(),
    label: year.toString(),
  }));

  const filterOptions = [
    { value: 'all', label: 'Tous' },
    { value: 'paid', label: 'Payés seulement' },
    { value: 'unpaid', label: 'Non payés seulement' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Gestion des Paiements"
        subtitle={`Paiements de ${formatMonthYear(selectedMonth, selectedYear)}`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sélecteur de période */}
        <Card className="mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar size={20} className="text-gray-500" />
              <span className="font-medium text-gray-700">Période :</span>
            </div>
            <Select
              value={selectedMonth.toString()}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              options={monthOptions}
              className="w-40"
            />
            <Select
              value={selectedYear.toString()}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              options={yearOptions}
              className="w-32"
            />
            <Button variant="secondary" onClick={handleCurrentMonth}>
              Mois actuel
            </Button>
          </div>
        </Card>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total à payer"
            value={formatCurrencyHTG(stats.totalToPay)}
            subtitle={`${stats.totalCount} personne${stats.totalCount > 1 ? 's' : ''}`}
            icon={DollarSign}
            gradient="bg-gradient-to-br from-blue-500 to-cyan-500"
          />
          <StatsCard
            title="Total payé"
            value={formatCurrencyHTG(stats.totalPaid)}
            subtitle={`${stats.paidCount} paiement${stats.paidCount > 1 ? 's' : ''}`}
            icon={CheckCircle}
            gradient="bg-gradient-to-br from-green-500 to-emerald-500"
          />
          <StatsCard
            title="Reste à payer"
            value={formatCurrencyHTG(stats.remaining)}
            subtitle={`${stats.totalCount - stats.paidCount} personne${stats.totalCount - stats.paidCount > 1 ? 's' : ''}`}
            icon={TrendingUp}
            gradient="bg-gradient-to-br from-orange-500 to-amber-500"
          />
          <StatsCard
            title="Progression"
            value={`${Math.round(stats.percentage)}%`}
            subtitle={`${stats.paidCount}/${stats.totalCount} personnes payées`}
            icon={Users}
            gradient="bg-gradient-to-br from-purple-500 to-pink-500"
          />
        </div>

        {/* Barre de progression */}
        <Card className="mb-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">Progression des paiements</span>
              <span className="font-semibold text-gray-900">{Math.round(stats.percentage)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(stats.percentage)}`}
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Onglets et filtres */}
        <Card className="mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Onglets */}
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('teachers')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'teachers'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                👨‍🏫 Professeurs ({teacherPayments.length})
              </button>
              <button
                onClick={() => setActiveTab('employees')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'employees'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                👥 Employés ({employeePayments.length})
              </button>
            </div>

            {/* Filtres */}
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Rechercher par nom..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64"
                />
              </div>
              <Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as FilterType)}
                options={filterOptions}
                className="w-full sm:w-48"
              />
            </div>
          </div>
        </Card>

        {/* Tableau des paiements */}
        <Card>
          {loading ? (
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          ) : filteredPayments.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Aucun résultat trouvé
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nom complet
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rôle
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Salaire
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPayments.map((status) => (
                    <tr key={status.person.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 font-semibold text-sm">
                              {status.person.first_name[0]}{status.person.last_name[0]}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {getFullName(status.person.first_name, status.person.last_name)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{status.person.role}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">
                          {formatCurrencyHTG(status.person.salary)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <PaymentBadge
                          isPaid={status.isPaid}
                          paymentDate={status.payment?.payment_date}
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          {!status.isPaid && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleMarkAsPaid(status.person, activeTab === 'teachers' ? 'teacher' : 'employee')}
                            >
                              Marquer comme payé
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewHistory(status.person, activeTab === 'teachers' ? 'teacher' : 'employee')}
                          >
                            <History size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Modals */}
      {selectedPerson && (
        <>
          <MarkAsPaidModal
            isOpen={isMarkAsPaidModalOpen}
            onClose={() => setIsMarkAsPaidModalOpen(false)}
            person={selectedPerson}
            personType={selectedPersonType}
            month={selectedMonth}
            year={selectedYear}
            onConfirm={handleConfirmPayment}
          />

          <PaymentHistoryModal
            isOpen={isHistoryModalOpen}
            onClose={() => setIsHistoryModalOpen(false)}
            person={selectedPerson}
            payments={paymentHistory}
          />
        </>
      )}
    </div>
  );
};
