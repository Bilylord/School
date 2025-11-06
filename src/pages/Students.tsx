import React, { useEffect, useState, useRef } from 'react';
import { Plus, Search, Download, Upload, Edit, Trash2, FileDown, FileSpreadsheet, FileText, Eye } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Table } from '@/components/common/Table';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { PhotoUpload } from '@/components/common/PhotoUpload';
import { Toast } from '@/components/common/Toast';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Student } from '@/types';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '@/hooks/useToast';
import { useConfirm } from '@/hooks/useConfirm';
import { db } from '@/services/database.service';
import { useStore } from '@/store/useStore';
import { formatDate, getFullName, calculateAge } from '@/utils/formatters';
import { validateStudentForm } from '@/utils/validators';
import { excelExportService } from '@/services/excelExport.service';
import { csvExportService } from '@/services/csvExport.service';

const CLASSES = [
  { value: 'PS', label: 'Petite Section' },
  { value: 'MS', label: 'Moyenne Section' },
  { value: 'GS', label: 'Grande Section' },
  { value: '1AF', label: '1ère Année Fondamentale' },
  { value: '2AF', label: '2ème Année Fondamentale' },
  { value: '3AF', label: '3ème Année Fondamentale' },
  { value: '4AF', label: '4ème Année Fondamentale' },
  { value: '5AF', label: '5ème Année Fondamentale' },
  { value: '6AF', label: '6ème Année Fondamentale' },
];

const STATUS_OPTIONS = [
  { value: 'actif', label: 'Actif' },
  { value: 'inactif', label: 'Inactif' },
];

const GENDER_OPTIONS = [
  { value: 'garçon', label: 'Garçon' },
  { value: 'fille', label: 'Fille' },
];

export const Students: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { students, setStudents, addStudent, updateStudent, removeStudent } = useStore();
  const { toasts, showSuccess, showError, removeToast } = useToast();
  const { confirm: confirmAction, isOpen: isConfirmOpen, options: confirmOptions, handleConfirm: handleConfirmAction, handleCancel: handleCancelAction } = useConfirm();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState<Partial<Student>>({
    nisu_code: '',
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: 'garçon',
    class: 'PS',
    father_name: '',
    mother_name: '',
    guardian_phone: '',
    enrollment_date: new Date().toISOString().split('T')[0],
    status: 'actif',
    photo_url: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<'excel' | 'csv'>('excel');

  useEffect(() => {
    loadStudents();
  }, []);

  // Détecter le paramètre edit dans l'URL
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId && students.length > 0) {
      const studentToEdit = students.find(s => s.id === parseInt(editId));
      if (studentToEdit) {
        handleOpenModal(studentToEdit);
        // Nettoyer le paramètre de l'URL
        setSearchParams({});
      }
    }
  }, [searchParams, students]);

  const loadStudents = async () => {
    try {
      const data = await db.getAllStudents();
      setStudents(data);
    } catch (error) {
      console.error('Erreur lors du chargement des élèves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      const results = await db.searchStudents(searchQuery);
      setStudents(results);
    } else {
      loadStudents();
    }
  };

  const handleOpenModal = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData(student);
    } else {
      setEditingStudent(null);
      setFormData({
        nisu_code: '',
        first_name: '',
        last_name: '',
        date_of_birth: '',
        gender: 'garçon',
        class: 'PS',
        father_name: '',
        mother_name: '',
        guardian_phone: '',
        enrollment_date: new Date().toISOString().split('T')[0],
        status: 'actif',
        photo_url: '',
      });
    }
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    const validation = validateStudentForm(formData);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    try {
      if (editingStudent) {
        const updated = await db.updateStudent(editingStudent.id!, formData as Student);
        if (updated) {
          updateStudent(editingStudent.id!, updated);
          setIsModalOpen(false);
          showSuccess('Élève modifié avec succès');
        }
      } else {
        const created = await db.createStudent(formData as Omit<Student, 'id' | 'created_at' | 'updated_at'>);
        addStudent(created);
        setIsModalOpen(false);
        showSuccess('Élève ajouté avec succès');
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      showError('Erreur lors de la sauvegarde de l\'élève. Veuillez réessayer.');
    }
  };

  const handleDelete = async (id: number) => {
    const student = students.find(s => s.id === id);
    const studentName = student ? `${student.first_name} ${student.last_name}` : 'cet élève';
    
    const confirmed = await confirmAction({
      title: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer ${studentName} ? Cette action est irréversible.`,
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      variant: 'danger',
    });

    if (confirmed) {
      try {
        await db.deleteStudent(id);
        removeStudent(id);
        showSuccess('Élève supprimé avec succès');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showError('Erreur lors de la suppression de l\'élève');
      }
    }
  };

  const handleExportClick = () => {
    setShowExportModal(true);
  };

  const handleConfirmExport = () => {
    if (selectedFormat === 'excel') {
      excelExportService.exportStudents(students);
    } else {
      csvExportService.exportStudents(students);
    }
    setShowExportModal(false);
  };

  const handleDownloadTemplate = (format: 'excel' | 'csv') => {
    if (format === 'excel') {
      excelExportService.downloadStudentsTemplate();
    } else {
      csvExportService.downloadStudentsTemplate();
    }
  };

  const handleImportClick = () => {
    setShowImportModal(true);
  };

  const handleConfirmImport = () => {
    setShowImportModal(false);
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      let importedStudents;
      
      if (selectedFormat === 'excel') {
        importedStudents = await excelExportService.importStudents(file);
      } else {
        importedStudents = await csvExportService.importStudents(file);
      }
      
      if (confirm(`Voulez-vous importer ${importedStudents.length} élève(s) ?`)) {
        for (const student of importedStudents) {
          const created = await db.createStudent(student);
          addStudent(created);
        }
        alert(`${importedStudents.length} élève(s) importé(s) avec succès !`);
      }
    } catch (error) {
      alert((error as Error).message || 'Erreur lors de l\'import');
    }

    // Reset input
    e.target.value = '';
  };

  const columns = [
    {
      key: 'nisu_code',
      header: 'Code NISU',
    },
    {
      key: 'full_name',
      header: 'Nom complet',
      render: (student: Student) => getFullName(student.first_name, student.last_name),
    },
    {
      key: 'date_of_birth',
      header: 'Âge',
      render: (student: Student) => `${calculateAge(student.date_of_birth)} ans`,
    },
    {
      key: 'class',
      header: 'Classe',
    },
    {
      key: 'guardian_phone',
      header: 'Téléphone',
    },
    {
      key: 'status',
      header: 'Statut',
      render: (student: Student) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            student.status === 'actif'
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {student.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (student: Student) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/students/${student.id}`);
            }}
            className="text-blue-600 hover:text-blue-800"
            title="Voir les détails"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleOpenModal(student);
            }}
            className="text-primary hover:text-primary-600"
            title="Modifier"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(student.id!);
            }}
            className="text-danger hover:text-red-600"
            title="Supprimer"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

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
    <div className="page-transition">
      <Header
        title="Gestion des Élèves"
        subtitle={`${students.length} élève(s) enregistré(s)`}
        actions={
          <div className="flex gap-2">
            <Button onClick={() => handleOpenModal()} variant="primary">
              <Plus size={18} className="mr-2" />
              Ajouter un élève
            </Button>
          </div>
        }
      />

      <div className="p-8">
        <Card>
          <div className="mb-6 flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" size={18} />
              <input
                type="text"
                placeholder="Rechercher par nom, NISU, classe..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <Button onClick={handleSearch} variant="secondary">
              Rechercher
            </Button>
            <Button onClick={handleImportClick} variant="ghost">
              <Upload size={18} className="mr-2" />
              Importer
            </Button>
            <Button onClick={handleExportClick} variant="ghost">
              <Download size={18} className="mr-2" />
              Exporter
            </Button>
          </div>

          <Table data={students} columns={columns} />
        </Card>
      </div>

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingStudent ? 'Modifier un élève' : 'Ajouter un élève'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editingStudent ? 'Modifier' : 'Ajouter'}
            </Button>
          </>
        }
      >
        {/* Section Photo */}
        <div className="mb-6">
          <PhotoUpload
            photo={formData.photo_url || null}
            onPhotoChange={(photo) => setFormData({ ...formData, photo_url: photo })}
            onPhotoRemove={() => setFormData({ ...formData, photo_url: '' })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Code NISU *"
            value={formData.nisu_code}
            onChange={(e) => setFormData({ ...formData, nisu_code: e.target.value })}
            error={errors.nisu_code}
            placeholder="Ex: ARIF20210703G0700001"
            helperText="6 à 20 caractères alphanumériques"
          />
          <Select
            label="Statut"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'actif' | 'inactif' })}
            options={STATUS_OPTIONS}
          />
          <Input
            label="Prénom *"
            value={formData.first_name}
            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
            error={errors.first_name}
          />
          <Input
            label="Nom *"
            value={formData.last_name}
            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
            error={errors.last_name}
          />
          <Input
            label="Date de naissance *"
            type="date"
            value={formData.date_of_birth}
            onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
            error={errors.date_of_birth}
          />
          <Select
            label="Genre *"
            value={formData.gender}
            onChange={(e) => setFormData({ ...formData, gender: e.target.value as 'garçon' | 'fille' })}
            options={GENDER_OPTIONS}
            error={errors.gender}
          />
          <Select
            label="Classe *"
            value={formData.class}
            onChange={(e) => setFormData({ ...formData, class: e.target.value })}
            options={CLASSES}
            error={errors.class}
          />
          <Input
            label="Nom du père"
            value={formData.father_name}
            onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
          />
          <Input
            label="Nom de la mère"
            value={formData.mother_name}
            onChange={(e) => setFormData({ ...formData, mother_name: e.target.value })}
          />
          <Input
            label="Téléphone responsable"
            value={formData.guardian_phone}
            onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
            error={errors.guardian_phone}
            placeholder="+509 3XXX XXXX"
          />
          <Input
            label="Date d'inscription *"
            type="date"
            value={formData.enrollment_date}
            onChange={(e) => setFormData({ ...formData, enrollment_date: e.target.value })}
          />
        </div>
      </Modal>

      {/* Modal de sélection du format d'export */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title="Choisir le format d'export"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-600">Sélectionnez le format dans lequel vous souhaitez exporter les élèves :</p>
          
          <div className="space-y-3">
            <button
              onClick={() => setSelectedFormat('excel')}
              className={`w-full flex items-center gap-4 p-4 border-2 rounded-lg transition-all ${
                selectedFormat === 'excel' 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <FileSpreadsheet size={32} className={selectedFormat === 'excel' ? 'text-blue-600' : 'text-gray-600'} />
              <div className="text-left flex-1">
                <div className="font-semibold text-gray-900">Excel (.xlsx)</div>
                <div className="text-sm text-gray-600">Format Microsoft Excel, idéal pour l'édition</div>
              </div>
              {selectedFormat === 'excel' && (
                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>

            <button
              onClick={() => setSelectedFormat('csv')}
              className={`w-full flex items-center gap-4 p-4 border-2 rounded-lg transition-all ${
                selectedFormat === 'csv' 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <FileText size={32} className={selectedFormat === 'csv' ? 'text-green-600' : 'text-gray-600'} />
              <div className="text-left flex-1">
                <div className="font-semibold text-gray-900">CSV (.csv)</div>
                <div className="text-sm text-gray-600">Format texte, compatible avec tous les systèmes</div>
              </div>
              {selectedFormat === 'csv' && (
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button variant="ghost" onClick={() => setShowExportModal(false)}>
              Annuler
            </Button>
            <Button 
              variant="primary" 
              onClick={handleConfirmExport}
            >
              <Download size={18} className="mr-2" />
              Exporter
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de sélection du format d'import */}
      <Modal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        title="Choisir le format d'import"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-600">Sélectionnez le format de votre fichier à importer :</p>
          
          <div className="space-y-3">
            <button
              onClick={() => setSelectedFormat('excel')}
              className={`w-full flex items-center gap-4 p-4 border-2 rounded-lg transition-all ${
                selectedFormat === 'excel' 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <FileSpreadsheet size={32} className={selectedFormat === 'excel' ? 'text-blue-600' : 'text-gray-600'} />
              <div className="text-left flex-1">
                <div className="font-semibold text-gray-900">Excel (.xlsx)</div>
                <div className="text-sm text-gray-600">Fichier Microsoft Excel</div>
              </div>
              {selectedFormat === 'excel' && (
                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>

            <button
              onClick={() => setSelectedFormat('csv')}
              className={`w-full flex items-center gap-4 p-4 border-2 rounded-lg transition-all ${
                selectedFormat === 'csv' 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <FileText size={32} className={selectedFormat === 'csv' ? 'text-green-600' : 'text-gray-600'} />
              <div className="text-left flex-1">
                <div className="font-semibold text-gray-900">CSV (.csv)</div>
                <div className="text-sm text-gray-600">Fichier texte séparé par virgules</div>
              </div>
              {selectedFormat === 'csv' && (
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
            <div className="flex gap-2">
              <FileDown size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <strong>Besoin d'un template ?</strong>
                <div className="mt-1 space-x-2">
                  <button 
                    onClick={() => handleDownloadTemplate('excel')}
                    className="underline hover:no-underline"
                  >
                    Télécharger template Excel
                  </button>
                  <span>•</span>
                  <button 
                    onClick={() => handleDownloadTemplate('csv')}
                    className="underline hover:no-underline"
                  >
                    Télécharger template CSV
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button variant="ghost" onClick={() => setShowImportModal(false)}>
              Annuler
            </Button>
            <Button 
              variant="primary" 
              onClick={handleConfirmImport}
            >
              <Upload size={18} className="mr-2" />
              Continuer
            </Button>
          </div>
        </div>
      </Modal>

      {/* Toasts */}
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={handleCancelAction}
        onConfirm={handleConfirmAction}
        title={confirmOptions.title}
        message={confirmOptions.message}
        confirmText={confirmOptions.confirmText}
        cancelText={confirmOptions.cancelText}
        variant={confirmOptions.variant}
      />
    </div>
  );
};
