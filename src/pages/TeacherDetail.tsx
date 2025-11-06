import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { NotFound } from './NotFound';
import { db } from '@/services/database.service';
import { pdfExportService } from '@/services/pdfExport.service';
import { printService } from '@/services/print.service';
import { Teacher } from '@/types';
import { 
  ArrowLeft, 
  User, 
  Calendar, 
  Phone, 
  Mail,
  Briefcase,
  DollarSign,
  Edit,
  Trash2,
  FileDown,
  Printer
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const TeacherDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    loadTeacher();
  }, [id]);

  const loadTeacher = async () => {
    if (!id || isNaN(parseInt(id))) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    
    try {
      const teachers = await db.getAllTeachers();
      const foundTeacher = teachers.find((t: Teacher) => t.id === parseInt(id));
      
      if (foundTeacher) {
        setTeacher(foundTeacher);
      } else {
        setNotFound(true);
      }
    } catch (error) {
      console.error('Erreur lors du chargement du professeur:', error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (teacher?.id) {
      navigate(`/teachers?edit=${teacher.id}`);
    }
  };

  const handleDelete = async () => {
    if (!teacher?.id) return;
    
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${teacher.first_name} ${teacher.last_name} ?`)) {
      try {
        await db.deleteTeacher(teacher.id);
        navigate('/teachers');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression du professeur');
      }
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

  if (notFound || !teacher) {
    return <NotFound />;
  }

  const yearsOfService = new Date().getFullYear() - new Date(teacher.hire_date).getFullYear();

  return (
    <div className="min-h-screen bg-gray-50 page-transition">
      {/* Header avec actions */}
      <div className="bg-white border-b border-gray-200 px-8 py-4">
        <div className="max-w-4xl mx-auto">
          <Breadcrumbs />
        </div>
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <button
            onClick={() => navigate('/teachers')}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft size={20} />
            Retour à la liste
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => printService.printTeacherCard(teacher)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              title="Imprimer la fiche"
            >
              <Printer size={18} />
              Imprimer
            </button>
            <button
              onClick={() => pdfExportService.exportTeacherCard(teacher)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              title="Télécharger en PDF"
            >
              <FileDown size={18} />
              PDF
            </button>
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              <Edit size={18} />
              Modifier
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <Trash2 size={18} />
              Supprimer
            </button>
          </div>
        </div>
      </div>

      <div className="p-8">
        {/* Fiche centrée */}
        <div className="max-w-4xl mx-auto">
          <Card className="overflow-hidden">
            {/* En-tête avec photo */}
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 px-8 py-12 text-center border-b border-gray-200">
              {/* Photo */}
              <div className="flex justify-center mb-6">
                {teacher.photo_url ? (
                  <img 
                    src={teacher.photo_url} 
                    alt={`${teacher.first_name} ${teacher.last_name}`}
                    className="w-40 h-40 object-cover rounded-full border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-40 h-40 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                    <User size={64} className="text-gray-400" />
                  </div>
                )}
              </div>

              {/* Nom et infos principales */}
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {teacher.first_name} {teacher.last_name}
              </h1>
              <div className="flex items-center justify-center gap-3 text-gray-600 mb-4">
                <span className="flex items-center gap-1">
                  <Briefcase size={18} />
                  Professeur
                </span>
                <span>•</span>
                <span>{teacher.role}</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                <span>Depuis {format(new Date(teacher.hire_date), 'yyyy', { locale: fr })}</span>
                <span>•</span>
                <span>{yearsOfService} {yearsOfService > 1 ? 'ans' : 'an'} de service</span>
              </div>
              <div className="mt-4">
                <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-medium ${
                  teacher.status === 'actif' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  <span className={`w-2 h-2 rounded-full mr-2 ${
                    teacher.status === 'actif' ? 'bg-green-500' : 'bg-gray-500'
                  }`}></span>
                  {teacher.status === 'actif' ? 'Actif' : 'Inactif'}
                </span>
              </div>
            </div>

            {/* Contenu */}
            <div className="p-8 space-y-6">
              {/* Informations personnelles */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2 pb-2 border-b border-gray-200">
                  <User size={20} className="text-orange-600" />
                  Informations personnelles
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className="text-gray-400 mt-0.5">👤</div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Nom complet</p>
                      <p className="text-gray-900 font-medium">{teacher.first_name} {teacher.last_name}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className="text-gray-400 mt-0.5">💼</div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Rôle</p>
                      <p className="text-gray-900 font-medium">{teacher.role}</p>
                    </div>
                  </div>
                  {teacher.phone && (
                    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                      <Phone size={20} className="text-gray-400 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-500">Téléphone</p>
                        <p className="text-gray-900 font-medium">{teacher.phone}</p>
                      </div>
                    </div>
                  )}
                  {teacher.email && (
                    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                      <Mail size={20} className="text-gray-400 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="text-gray-900 font-medium">{teacher.email}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <Calendar size={20} className="text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Date d'embauche</p>
                      <p className="text-gray-900 font-medium">
                        {format(new Date(teacher.hire_date), 'dd MMMM yyyy', { locale: fr })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informations salariales */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2 pb-2 border-b border-gray-200">
                  <DollarSign size={20} className="text-orange-600" />
                  Informations salariales
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-orange-50 border border-orange-200">
                    <div className="text-orange-600 mt-0.5">💰</div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Salaire mensuel</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {teacher.salary.toLocaleString('fr-FR')} <span className="text-lg font-normal text-gray-600">HTG</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 border border-gray-200">
                    <div className="text-gray-400 mt-0.5">📊</div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Salaire annuel</p>
                      <p className="text-xl font-semibold text-gray-900">
                        {(teacher.salary * 12).toLocaleString('fr-FR')} <span className="text-base font-normal text-gray-600">HTG</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions rapides */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2 pb-2 border-b border-gray-200">
                  <span className="text-orange-600">⚡</span>
                  Actions rapides
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <button
                    onClick={() => navigate(`/payments?teacher=${teacher.id}`)}
                    className="flex items-center gap-3 px-4 py-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors font-medium"
                  >
                    <DollarSign size={20} />
                    <span>Voir les paiements</span>
                  </button>
                  <button
                    onClick={handleEdit}
                    className="flex items-center gap-3 px-4 py-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                  >
                    <Edit size={20} />
                    <span>Modifier les informations</span>
                  </button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
