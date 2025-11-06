import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { NotFound } from './NotFound';
import { db } from '@/services/database.service';
import { pdfExportService } from '@/services/pdfExport.service';
import { printService } from '@/services/print.service';
import { Student } from '@/types';
import { 
  ArrowLeft, 
  User, 
  Calendar, 
  Phone, 
  Users as UsersIcon, 
  GraduationCap,
  Edit,
  Trash2,
  DollarSign,
  Mail,
  MapPin,
  FileDown,
  Printer
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const StudentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    loadStudent();
  }, [id]);

  const loadStudent = async () => {
    if (!id || isNaN(parseInt(id))) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    
    try {
      const students = await db.getAllStudents();
      const foundStudent = students.find((s: Student) => s.id === parseInt(id));
      
      if (foundStudent) {
        setStudent(foundStudent);
      } else {
        // Élève non trouvé
        setNotFound(true);
      }
    } catch (error) {
      console.error('Erreur lors du chargement de l\'élève:', error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (student?.id) {
      navigate(`/students?edit=${student.id}`);
    }
  };

  const handleDelete = async () => {
    if (!student?.id) return;
    
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${student.first_name} ${student.last_name} ?`)) {
      try {
        await db.deleteStudent(student.id);
        navigate('/students');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression de l\'élève');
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

  if (notFound || !student) {
    return <NotFound />;
  }

  const age = student.date_of_birth 
    ? Math.floor((new Date().getTime() - new Date(student.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null;

  return (
    <div className="min-h-screen bg-gray-50 page-transition">
      {/* Header avec actions */}
      <div className="bg-white border-b border-gray-200 px-8 py-4">
        <div className="max-w-4xl mx-auto">
          <Breadcrumbs />
        </div>
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <button
            onClick={() => navigate('/students')}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft size={20} />
            Retour à la liste
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => printService.printStudentCard(student)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              title="Imprimer la fiche"
            >
              <Printer size={18} />
              Imprimer
            </button>
            <button
              onClick={() => pdfExportService.exportStudentCard(student)}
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
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 px-8 py-12 text-center border-b border-gray-200">
              {/* Photo */}
              <div className="flex justify-center mb-6">
                {student.photo_url ? (
                  <img 
                    src={student.photo_url} 
                    alt={`${student.first_name} ${student.last_name}`}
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
                {student.first_name} {student.last_name}
              </h1>
              <div className="flex items-center justify-center gap-3 text-gray-600 mb-4">
                <span className="flex items-center gap-1">
                  <GraduationCap size={18} />
                  Élève
                </span>
                <span>•</span>
                <span>{student.class}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="text-sm text-gray-600">Code NISU:</span>
                <span className="text-sm font-mono font-medium text-gray-900">{student.nisu_code}</span>
              </div>
              <div className="mt-4">
                <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-medium ${
                  student.status === 'actif' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  <span className={`w-2 h-2 rounded-full mr-2 ${
                    student.status === 'actif' ? 'bg-green-500' : 'bg-gray-500'
                  }`}></span>
                  {student.status === 'actif' ? 'Actif' : 'Inactif'}
                </span>
              </div>
            </div>

            {/* Contenu */}
            <div className="p-8 space-y-6">
              {/* Informations personnelles */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2 pb-2 border-b border-gray-200">
                  <User size={20} className="text-blue-600" />
                  Informations personnelles
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className="text-gray-400 mt-0.5">📅</div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Date de naissance</p>
                      <p className="text-gray-900 font-medium">
                        {format(new Date(student.date_of_birth), 'dd MMMM yyyy', { locale: fr })}
                        {age && <span className="text-gray-500 text-sm ml-2">({age} ans)</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className="text-gray-400 mt-0.5">👤</div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Genre</p>
                      <p className="text-gray-900 font-medium capitalize">{student.gender}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className="text-gray-400 mt-0.5">🎓</div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Classe</p>
                      <p className="text-gray-900 font-medium">{student.class}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className="text-gray-400 mt-0.5">📝</div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Date d'inscription</p>
                      <p className="text-gray-900 font-medium">
                        {format(new Date(student.enrollment_date), 'dd MMMM yyyy', { locale: fr })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informations des parents */}
              {(student.father_name || student.mother_name || student.guardian_phone) && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2 pb-2 border-b border-gray-200">
                    <UsersIcon size={20} className="text-blue-600" />
                    Parents / Tuteurs
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {student.father_name && (
                      <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                        <div className="text-gray-400 mt-0.5">👨</div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-500">Père</p>
                          <p className="text-gray-900 font-medium">{student.father_name}</p>
                        </div>
                      </div>
                    )}
                    {student.mother_name && (
                      <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                        <div className="text-gray-400 mt-0.5">👩</div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-500">Mère</p>
                          <p className="text-gray-900 font-medium">{student.mother_name}</p>
                        </div>
                      </div>
                    )}
                    {student.guardian_phone && (
                      <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 md:col-span-2">
                        <Phone size={20} className="text-gray-400 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-gray-500">Téléphone du tuteur</p>
                          <p className="text-gray-900 font-medium">{student.guardian_phone}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Actions rapides */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2 pb-2 border-b border-gray-200">
                  <span className="text-blue-600">⚡</span>
                  Actions rapides
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <button
                    onClick={() => navigate(`/student-payments?student=${student.id}`)}
                    className="flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium"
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
