import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, GraduationCap, Briefcase, TrendingUp } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { db } from '@/services/database.service';
import { localStorageService } from '@/services/localStorage.service';
import { Stats, ClassDistribution, SchoolInfo } from '@/types';

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon: Icon, label, value, color }) => (
  <Card hover>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-text-light mb-1">{label}</p>
        <p className="text-3xl font-bold text-text">{value}</p>
      </div>
      <div className={`p-4 rounded-xl ${color}`}>
        <Icon size={32} className="text-white" />
      </div>
    </div>
  </Card>
);

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ students: 0, teachers: 0, employees: 0 });
  const [classDistribution, setClassDistribution] = useState<ClassDistribution[]>([]);
  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    // Charger les infos de l'école
    const info = localStorageService.getSchoolInfo();
    setSchoolInfo(info);
  }, []);

  const loadData = async () => {
    try {
      const [statsData, classData] = await Promise.all([
        db.getStats(),
        db.getStudentsByClass(),
      ]);
      setStats(statsData);
      setClassDistribution(classData);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-text-light">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header
        title="Tableau de bord"
        subtitle="Vue d'ensemble de votre école"
      />

      <div className="p-8">
        {/* School Info Banner with Logo */}
        {schoolInfo && (schoolInfo.logo_path || schoolInfo.name) && (
          <div className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
            <div className="flex items-center gap-6">
              {schoolInfo.logo_path && (
                <div className="flex-shrink-0">
                  <img 
                    src={schoolInfo.logo_path} 
                    alt={`Logo ${schoolInfo.name}`}
                    className="w-20 h-20 object-contain bg-white rounded-lg p-2 border-2 border-blue-300 shadow-sm"
                  />
                </div>
              )}
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-800">{schoolInfo.name}</h2>
                {schoolInfo.slogan && (
                  <p className="text-sm text-gray-600 mt-1 italic">"{schoolInfo.slogan}"</p>
                )}
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                  {schoolInfo.type && (
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                      {schoolInfo.type}
                    </span>
                  )}
                  {schoolInfo.founding_year && (
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                      Fondée en {schoolInfo.founding_year}
                    </span>
                  )}
                  {schoolInfo.city && (
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                      {schoolInfo.city}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            icon={GraduationCap}
            label="Élèves actifs"
            value={stats.students}
            color="bg-primary"
          />
          <StatCard
            icon={Users}
            label="Professeurs actifs"
            value={stats.teachers}
            color="bg-accent"
          />
          <StatCard
            icon={Briefcase}
            label="Employés actifs"
            value={stats.employees}
            color="bg-secondary"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Class Distribution */}
          <Card>
            <h3 className="text-lg font-semibold text-text mb-4">Répartition par classe</h3>
            {classDistribution.length === 0 ? (
              <p className="text-text-light text-center py-8">Aucune donnée disponible</p>
            ) : (
              <div className="space-y-3">
                {classDistribution.map((item) => (
                  <div key={item.class} className="flex items-center justify-between">
                    <span className="text-text font-medium">{item.class}</span>
                    <div className="flex items-center gap-3">
                      <div className="w-48 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{
                            width: `${(item.count / stats.students) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-text-light text-sm w-8 text-right">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Activity */}
          <Card>
            <h3 className="text-lg font-semibold text-text mb-4">Activité récente</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
                <div className="w-2 h-2 bg-success rounded-full mt-2"></div>
                <div>
                  <p className="text-text text-sm">Nouvel élève inscrit</p>
                  <p className="text-text-light text-xs mt-1">Il y a 2 heures</p>
                </div>
              </div>
              <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                <div>
                  <p className="text-text text-sm">Paiement enregistré</p>
                  <p className="text-text-light text-xs mt-1">Il y a 5 heures</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-accent rounded-full mt-2"></div>
                <div>
                  <p className="text-text text-sm">Nouveau professeur ajouté</p>
                  <p className="text-text-light text-xs mt-1">Hier</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-6">
          <h3 className="text-lg font-semibold text-text mb-4">Actions rapides</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button 
              onClick={() => navigate('/students')}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-primary-50 transition-colors"
            >
              <GraduationCap className="mx-auto mb-2 text-primary" size={24} />
              <p className="text-sm text-text font-medium">Ajouter un élève</p>
            </button>
            <button 
              onClick={() => navigate('/teachers')}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-accent hover:bg-accent-50 transition-colors"
            >
              <Users className="mx-auto mb-2 text-accent" size={24} />
              <p className="text-sm text-text font-medium">Ajouter un professeur</p>
            </button>
            <button 
              onClick={() => navigate('/employees')}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-secondary hover:bg-secondary-50 transition-colors"
            >
              <Briefcase className="mx-auto mb-2 text-secondary" size={24} />
              <p className="text-sm text-text font-medium">Ajouter un employé</p>
            </button>
            <button 
              onClick={() => navigate('/reports')}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-success hover:bg-green-50 transition-colors"
            >
              <TrendingUp className="mx-auto mb-2 text-success" size={24} />
              <p className="text-sm text-text font-medium">Voir les rapports</p>
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};
