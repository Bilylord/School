import React, { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  GraduationCap, 
  Briefcase, 
  DollarSign,
  Calendar,
  PieChart,
  BarChart3,
  Download
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { db } from '@/services/database.service';
import { useStore } from '@/store/useStore';

interface ReportStats {
  totalStudents: number;
  activeStudents: number;
  inactiveStudents: number;
  totalTeachers: number;
  activeTeachers: number;
  totalEmployees: number;
  activeEmployees: number;
  totalPayments: number;
  totalRevenue: number;
  averagePayment: number;
  classDistribution: { class: string; count: number; percentage: number }[];
  genderDistribution: { gender: string; count: number; percentage: number }[];
  paymentsByMonth: { month: string; amount: number; count: number }[];
}

export const Reports: React.FC = () => {
  const { students, teachers, employees } = useStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ReportStats | null>(null);

  useEffect(() => {
    loadReports();
  }, [students, teachers, employees]);

  const loadReports = async () => {
    try {
      // Charger toutes les données
      const allStudents = await db.getAllStudents();
      const allTeachers = await db.getAllTeachers();
      const allEmployees = await db.getAllEmployees();
      
      // Obtenir les paiements des 6 derniers mois
      const currentDate = new Date();
      const allPayments: any[] = [];
      
      for (let i = 0; i < 6; i++) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const teacherPayments = await db.getPaymentHistory('teacher', 0);
        const employeePayments = await db.getPaymentHistory('employee', 0);
        allPayments.push(...teacherPayments, ...employeePayments);
      }

      // Calculer les statistiques
      const activeStudents = allStudents.filter(s => s.status === 'actif');
      const inactiveStudents = allStudents.filter(s => s.status === 'inactif');
      const activeTeachers = allTeachers.filter(t => t.status === 'actif');
      const activeEmployees = allEmployees.filter(e => e.status === 'actif');

      // Distribution par classe
      const classCount: Record<string, number> = {};
      allStudents.forEach(student => {
        classCount[student.class] = (classCount[student.class] || 0) + 1;
      });
      const classDistribution = Object.entries(classCount).map(([className, count]) => ({
        class: className,
        count,
        percentage: (count / allStudents.length) * 100
      }));

      // Distribution par genre
      const genderCount: Record<string, number> = {};
      allStudents.forEach(student => {
        genderCount[student.gender] = (genderCount[student.gender] || 0) + 1;
      });
      const genderDistribution = Object.entries(genderCount).map(([gender, count]) => ({
        gender: gender === 'garçon' ? 'Garçons' : 'Filles',
        count,
        percentage: (count / allStudents.length) * 100
      }));

      // Paiements par mois
      const paymentsByMonth: Record<string, { amount: number; count: number }> = {};
      allPayments.forEach(payment => {
        const date = new Date(payment.payment_date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (!paymentsByMonth[monthKey]) {
          paymentsByMonth[monthKey] = { amount: 0, count: 0 };
        }
        paymentsByMonth[monthKey].amount += payment.amount;
        paymentsByMonth[monthKey].count += 1;
      });

      const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
      const paymentsData = Object.entries(paymentsByMonth)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-6) // Derniers 6 mois
        .map(([key, data]) => {
          const [year, month] = key.split('-');
          return {
            month: `${monthNames[parseInt(month) - 1]} ${year}`,
            amount: data.amount,
            count: data.count
          };
        });

      const totalRevenue = allPayments.reduce((sum, p) => sum + p.amount, 0);
      const averagePayment = allPayments.length > 0 ? totalRevenue / allPayments.length : 0;

      setStats({
        totalStudents: allStudents.length,
        activeStudents: activeStudents.length,
        inactiveStudents: inactiveStudents.length,
        totalTeachers: allTeachers.length,
        activeTeachers: activeTeachers.length,
        totalEmployees: allEmployees.length,
        activeEmployees: activeEmployees.length,
        totalPayments: allPayments.length,
        totalRevenue,
        averagePayment,
        classDistribution,
        genderDistribution,
        paymentsByMonth: paymentsData
      });
    } catch (error) {
      console.error('Erreur lors du chargement des rapports:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    if (!stats) return;

    const reportData = {
      date: new Date().toISOString(),
      statistics: stats,
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rapport-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-HT', {
      style: 'currency',
      currency: 'HTG',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-text-light">Chargement des rapports...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-text-light">Aucune donnée disponible</p>
      </div>
    );
  }

  return (
    <div>
      <Header
        title="Rapports et Statistiques"
        subtitle="Analyse détaillée de votre école"
        actions={
          <Button onClick={exportReport} variant="accent">
            <Download size={18} className="mr-2" />
            Exporter le rapport
          </Button>
        }
      />

      <div className="p-8 space-y-6">
        {/* Vue d'ensemble */}
        <div>
          <h2 className="text-xl font-bold text-text mb-4 flex items-center gap-2">
            <TrendingUp size={24} className="text-primary" />
            Vue d'ensemble
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-light">Total Élèves</p>
                  <p className="text-2xl font-bold text-text">{stats.totalStudents}</p>
                  <p className="text-xs text-success mt-1">
                    {stats.activeStudents} actifs • {stats.inactiveStudents} inactifs
                  </p>
                </div>
                <GraduationCap size={32} className="text-primary" />
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-light">Total Professeurs</p>
                  <p className="text-2xl font-bold text-text">{stats.totalTeachers}</p>
                  <p className="text-xs text-success mt-1">{stats.activeTeachers} actifs</p>
                </div>
                <Users size={32} className="text-accent" />
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-light">Total Employés</p>
                  <p className="text-2xl font-bold text-text">{stats.totalEmployees}</p>
                  <p className="text-xs text-success mt-1">{stats.activeEmployees} actifs</p>
                </div>
                <Briefcase size={32} className="text-secondary" />
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-light">Total Paiements</p>
                  <p className="text-2xl font-bold text-text">{stats.totalPayments}</p>
                  <p className="text-xs text-success mt-1">{formatCurrency(stats.totalRevenue)}</p>
                </div>
                <DollarSign size={32} className="text-success" />
              </div>
            </Card>
          </div>
        </div>

        {/* Statistiques des élèves */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Distribution par classe */}
          <Card>
            <h3 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
              <BarChart3 size={20} className="text-primary" />
              Répartition par classe
            </h3>
            {stats.classDistribution.length === 0 ? (
              <p className="text-text-light text-center py-8">Aucune donnée disponible</p>
            ) : (
              <div className="space-y-3">
                {stats.classDistribution.map((item) => (
                  <div key={item.class}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-text">{item.class}</span>
                      <span className="text-sm text-text-light">
                        {item.count} ({item.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Distribution par genre */}
          <Card>
            <h3 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
              <PieChart size={20} className="text-accent" />
              Répartition par genre
            </h3>
            {stats.genderDistribution.length === 0 ? (
              <p className="text-text-light text-center py-8">Aucune donnée disponible</p>
            ) : (
              <div className="space-y-4">
                {stats.genderDistribution.map((item, index) => (
                  <div key={item.gender}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div 
                          className={`w-4 h-4 rounded-full ${
                            index === 0 ? 'bg-blue-500' : 'bg-pink-500'
                          }`}
                        />
                        <span className="text-sm font-medium text-text">{item.gender}</span>
                      </div>
                      <span className="text-sm text-text-light">
                        {item.count} ({item.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          index === 0 ? 'bg-blue-500' : 'bg-pink-500'
                        }`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Statistiques financières */}
        <Card>
          <h3 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
            <DollarSign size={20} className="text-success" />
            Statistiques financières
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-success-50 rounded-lg">
              <p className="text-sm text-text-light mb-1">Revenu total</p>
              <p className="text-2xl font-bold text-success">{formatCurrency(stats.totalRevenue)}</p>
            </div>
            <div className="text-center p-4 bg-primary-50 rounded-lg">
              <p className="text-sm text-text-light mb-1">Nombre de paiements</p>
              <p className="text-2xl font-bold text-primary">{stats.totalPayments}</p>
            </div>
            <div className="text-center p-4 bg-accent-50 rounded-lg">
              <p className="text-sm text-text-light mb-1">Paiement moyen</p>
              <p className="text-2xl font-bold text-accent">{formatCurrency(stats.averagePayment)}</p>
            </div>
          </div>
        </Card>

        {/* Paiements par mois */}
        {stats.paymentsByMonth.length > 0 && (
          <Card>
            <h3 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
              <Calendar size={20} className="text-primary" />
              Évolution des paiements (6 derniers mois)
            </h3>
            <div className="space-y-3">
              {stats.paymentsByMonth.map((item) => (
                <div key={item.month}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-text">{item.month}</span>
                    <span className="text-sm text-text-light">
                      {formatCurrency(item.amount)} ({item.count} paiements)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-success h-2 rounded-full transition-all"
                      style={{ 
                        width: `${Math.min((item.amount / Math.max(...stats.paymentsByMonth.map(p => p.amount))) * 100, 100)}%` 
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Résumé */}
        <Card className="bg-gradient-to-r from-primary-50 to-accent-50">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-white rounded-lg">
              <TrendingUp size={32} className="text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-text mb-2">Résumé de l'école</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-text-light">
                <div>
                  <p>• {stats.totalStudents} élèves inscrits ({stats.activeStudents} actifs)</p>
                  <p>• {stats.totalTeachers} professeurs ({stats.activeTeachers} actifs)</p>
                  <p>• {stats.totalEmployees} employés ({stats.activeEmployees} actifs)</p>
                </div>
                <div>
                  <p>• {stats.totalPayments} paiements enregistrés</p>
                  <p>• Revenu total: {formatCurrency(stats.totalRevenue)}</p>
                  <p>• Paiement moyen: {formatCurrency(stats.averagePayment)}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
