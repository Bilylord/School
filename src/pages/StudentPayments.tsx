import React, { useEffect, useState } from 'react';
import { GraduationCap, DollarSign, Users, TrendingUp, Search } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Select } from '@/components/common/Select';
import { Button } from '@/components/common/Button';
import { StatsCard } from '@/components/payments/StatsCard';
import { StudentPaymentCard } from '@/components/studentPayments/StudentPaymentCard';
import { RecordPaymentModal } from '@/components/studentPayments/RecordPaymentModal';
import { StudentDetailsModal } from '@/components/studentPayments/StudentDetailsModal';
import { StudentPaymentStatus, StudentPayment } from '@/types';
import { localStorageService } from '@/services/localStorage.service';
import {
  getCurrentSchoolYear,
  getSchoolYearOptions,
  filterStudents,
  sortStudents,
} from '@/utils/studentPayment.utils';
import { formatCurrencyHTG } from '@/utils/payment.utils';

type LevelFilter = 'all' | 'kindergarten' | 'fondamental';
type StatusFilter = 'all' | 'up-to-date' | 'partial' | 'late' | 'none';

export const StudentPayments: React.FC = () => {
  const [schoolYear, setSchoolYear] = useState(getCurrentSchoolYear());
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<'name' | 'class' | 'progress' | 'status'>('name');

  const [studentStatuses, setStudentStatuses] = useState<StudentPaymentStatus[]>([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    kindergartenCount: 0,
    fondamentalCount: 0,
    totalExpected: 0,
    totalCollected: 0,
    collectionRate: 0,
    upToDateCount: 0,
    partialCount: 0,
    lateCount: 0,
    noneCount: 0,
  });

  const [isRecordPaymentModalOpen, setIsRecordPaymentModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentPaymentStatus | null>(null);
  const [selectedStudentPayments, setSelectedStudentPayments] = useState<StudentPayment[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [schoolYear]);

  const loadData = () => {
    setLoading(true);
    try {
      // Initialiser la config de l'année scolaire si nécessaire
      localStorageService.initializeSchoolYearConfig(schoolYear);

      // Charger les statuts de paiement
      const statuses = localStorageService.getAllStudentPaymentStatuses(schoolYear);
      setStudentStatuses(statuses);

      // Charger les statistiques
      const paymentStats = localStorageService.getStudentPaymentStats(schoolYear);
      setStats(paymentStats);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordPayment = (student: StudentPaymentStatus) => {
    setSelectedStudent(student);
    setIsRecordPaymentModalOpen(true);
  };

  const handleViewDetails = (student: StudentPaymentStatus) => {
    setSelectedStudent(student);
    const payments = localStorageService.getStudentPayments(student.student.id!, schoolYear);
    setSelectedStudentPayments(payments);
    setIsDetailsModalOpen(true);
  };

  const handleConfirmPayment = (data: {
    paymentNumber: 1 | 2 | 3;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    receiptNumber: string;
    notes: string;
    isPartial: boolean;
  }) => {
    if (!selectedStudent) return;

    try {
      const selectedPayment = selectedStudent.paymentPlan.payments.find(
        p => p.number === data.paymentNumber
      );

      localStorageService.recordStudentPayment({
        student_id: selectedStudent.student.id!,
        school_year: schoolYear,
        payment_number: data.paymentNumber,
        amount: data.amount,
        expected_amount: selectedPayment?.expectedAmount || 0,
        payment_date: data.paymentDate,
        payment_method: data.paymentMethod as any,
        receipt_number: data.receiptNumber,
        notes: data.notes,
        is_partial: data.isPartial,
      });

      // Recharger les données
      loadData();

      // Message de succès
      alert(`✅ Paiement enregistré pour ${selectedStudent.student.first_name} ${selectedStudent.student.last_name} - Versement ${data.paymentNumber}`);

      setIsRecordPaymentModalOpen(false);
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement du paiement:', error);
      alert('❌ Erreur lors de l\'enregistrement du paiement');
    }
  };

  const handleCurrentYear = () => {
    setSchoolYear(getCurrentSchoolYear());
  };

  // Filtrer et trier les élèves
  const filteredStudents = filterStudents(studentStatuses, {
    search: searchQuery,
    level: levelFilter,
    class: classFilter !== 'all' ? classFilter : undefined,
    status: statusFilter,
  });

  const sortedStudents = sortStudents(filteredStudents, sortBy);

  // Options pour les filtres
  const schoolYearOptions = getSchoolYearOptions().map(year => ({
    value: year,
    label: year,
  }));

  const levelOptions = [
    { value: 'all', label: 'Tous les niveaux' },
    { value: 'kindergarten', label: 'Kindergarten uniquement' },
    { value: 'fondamental', label: 'Fondamental uniquement' },
  ];

  // Extraire les classes uniques
  const uniqueClasses = Array.from(new Set(studentStatuses.map(s => s.student.class))).sort();
  const classOptions = [
    { value: 'all', label: 'Toutes les classes' },
    ...uniqueClasses.map(c => ({ value: c, label: c })),
  ];

  const statusOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'up-to-date', label: 'À jour' },
    { value: 'partial', label: 'Paiement partiel' },
    { value: 'late', label: 'En retard' },
    { value: 'none', label: 'Aucun paiement' },
  ];

  const sortOptions = [
    { value: 'name', label: 'Par nom' },
    { value: 'class', label: 'Par classe' },
    { value: 'progress', label: 'Par progression' },
    { value: 'status', label: 'Par statut' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Paiements Élèves"
        subtitle={`Gestion des paiements de scolarité - Année ${schoolYear}`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sélection de l'année scolaire */}
        <Card className="mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <GraduationCap size={20} className="text-gray-500" />
              <span className="font-medium text-gray-700">Année scolaire :</span>
            </div>
            <Select
              value={schoolYear}
              onChange={(e) => setSchoolYear(e.target.value)}
              options={schoolYearOptions}
              className="w-40"
            />
            <Button variant="secondary" onClick={handleCurrentYear}>
              Année actuelle
            </Button>
          </div>
        </Card>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Vue d'ensemble"
            value={`${stats.totalStudents} élèves`}
            subtitle={`K: ${stats.kindergartenCount} • F: ${stats.fondamentalCount}`}
            icon={Users}
            gradient="bg-gradient-to-br from-blue-500 to-cyan-500"
          />
          <StatsCard
            title="Total attendu"
            value={formatCurrencyHTG(stats.totalExpected)}
            subtitle="Montant total année"
            icon={DollarSign}
            gradient="bg-gradient-to-br from-purple-500 to-pink-500"
          />
          <StatsCard
            title="Total encaissé"
            value={formatCurrencyHTG(stats.totalCollected)}
            subtitle={`Taux: ${Math.round(stats.collectionRate)}%`}
            icon={TrendingUp}
            gradient="bg-gradient-to-br from-green-500 to-emerald-500"
          />
          <StatsCard
            title="Statuts"
            value={`${stats.upToDateCount} à jour`}
            subtitle={`${stats.partialCount} partiels • ${stats.lateCount} retards`}
            icon={GraduationCap}
            gradient="bg-gradient-to-br from-orange-500 to-amber-500"
          />
        </div>

        {/* Barre de progression globale */}
        <Card className="mb-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">Taux de recouvrement</span>
              <span className="font-semibold text-gray-900">{Math.round(stats.collectionRate)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-500 ${
                  stats.collectionRate >= 80 ? 'bg-green-500' :
                  stats.collectionRate >= 50 ? 'bg-orange-500' : 'bg-red-500'
                }`}
                style={{ width: `${stats.collectionRate}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Filtres et recherche */}
        <Card className="mb-6">
          <div className="space-y-4">
            {/* Ligne 1: Recherche */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Rechercher par nom, prénom ou code NISU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
              />
            </div>

            {/* Ligne 2: Filtres */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <Select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value as LevelFilter)}
                options={levelOptions}
              />
              <Select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                options={classOptions}
              />
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                options={statusOptions}
              />
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                options={sortOptions}
              />
              <div className="text-sm text-gray-600 flex items-center justify-center">
                {sortedStudents.length} résultat{sortedStudents.length > 1 ? 's' : ''}
              </div>
            </div>
          </div>
        </Card>

        {/* Liste des élèves */}
        {loading ? (
          <Card>
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          </Card>
        ) : sortedStudents.length === 0 ? (
          <Card>
            <div className="text-center py-12 text-gray-500">
              Aucun élève trouvé
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedStudents.map((status) => (
              <StudentPaymentCard
                key={status.student.id}
                status={status}
                onRecordPayment={() => handleRecordPayment(status)}
                onViewDetails={() => handleViewDetails(status)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {selectedStudent && (
        <>
          <RecordPaymentModal
            isOpen={isRecordPaymentModalOpen}
            onClose={() => setIsRecordPaymentModalOpen(false)}
            studentStatus={selectedStudent}
            onConfirm={handleConfirmPayment}
          />

          <StudentDetailsModal
            isOpen={isDetailsModalOpen}
            onClose={() => setIsDetailsModalOpen(false)}
            studentStatus={selectedStudent}
            payments={selectedStudentPayments}
          />
        </>
      )}
    </div>
  );
};
