import React, { useEffect, useState, useRef } from 'react';
import { Plus, Edit, Trash2, Download, Upload, FileDown, FileSpreadsheet, FileText, Eye } from 'lucide-react';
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
import { Teacher } from '@/types';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '@/hooks/useToast';
import { useConfirm } from '@/hooks/useConfirm';
import { db } from '@/services/database.service';
import { useStore } from '@/store/useStore';
import { formatCurrency, getFullName } from '@/utils/formatters';
import { validateTeacherForm } from '@/utils/validators';
import { excelExportService } from '@/services/excelExport.service';
import { csvExportService } from '@/services/csvExport.service';

const STATUS_OPTIONS = [
  { value: 'actif', label: 'Actif' },
  { value: 'inactif', label: 'Inactif' },
];

const TEACHER_ROLES = [
  { value: 'Enseignant(e) Maternelle', label: 'Enseignant(e) Maternelle' },
  { value: 'Enseignant(e) Primaire', label: 'Enseignant(e) Primaire' },
  { value: 'Enseignant(e) Kindergarten', label: 'Enseignant(e) Kindergarten' },
  { value: 'Enseignant(e) Fondamental', label: 'Enseignant(e) Fondamental' },
  { value: 'Directeur/Directrice', label: 'Directeur/Directrice' },
  { value: 'Directeur/Directrice Adjoint(e)', label: 'Directeur/Directrice Adjoint(e)' },
];

export const Teachers: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { teachers, setTeachers, addTeacher, updateTeacher, removeTeacher } = useStore();
  const { toasts, showSuccess, showError, removeToast } = useToast();
  const { confirm: confirmAction, isOpen: isConfirmOpen, options: confirmOptions, handleConfirm: handleConfirmAction, handleCancel: handleCancelAction } = useConfirm();
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [formData, setFormData] = useState<Partial<Teacher>>({
    first_name: '',
    last_name: '',
    role: 'Enseignant(e) Maternelle',
    phone: '',
    email: '',
    hire_date: new Date().toISOString().split('T')[0],
    salary: 0,
    status: 'actif',
    photo_url: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<'excel' | 'csv'>('excel');

  useEffect(() => {
    loadTeachers();
  }, []);

  // Détecter le paramètre edit dans l'URL
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId && teachers.length > 0) {
      const teacherToEdit = teachers.find(t => t.id === parseInt(editId));
      if (teacherToEdit) {
        handleOpenModal(teacherToEdit);
        // Nettoyer le paramètre de l'URL
        setSearchParams({});
      }
    }
  }, [searchParams, teachers]);

  const loadTeachers = async () => {
    try {
      const data = await db.getAllTeachers();
      setTeachers(data);
    } catch (error) {
      console.error('Erreur lors du chargement des professeurs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (teacher?: Teacher) => {
    if (teacher) {
      setEditingTeacher(teacher);
      setFormData(teacher);
    } else {
      setEditingTeacher(null);
      setFormData({
        first_name: '',
        last_name: '',
        role: 'Enseignant(e) Maternelle',
        phone: '',
        email: '',
        hire_date: new Date().toISOString().split('T')[0],
        salary: 0,
        status: 'actif',
        photo_url: '',
      });
    }
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    const validation = validateTeacherForm(formData);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    try {
      if (editingTeacher && editingTeacher.id) {
        const updated = await db.updateTeacher(editingTeacher.id, formData as Teacher);
        if (updated) {
          updateTeacher(editingTeacher.id, updated);
        }
        setIsModalOpen(false);
        showSuccess('Professeur modifié avec succès');
      } else {
        const created = await db.createTeacher(formData as Omit<Teacher, 'id' | 'created_at' | 'updated_at'>);
        addTeacher(created);
        setIsModalOpen(false);
        showSuccess('Professeur ajouté avec succès');
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      showError('Erreur lors de la sauvegarde du professeur. Veuillez réessayer.');
    }
  };

  const handleDelete = async (id: number) => {
    const teacher = teachers.find(t => t.id === id);
    const teacherName = teacher ? `${teacher.first_name} ${teacher.last_name}` : 'ce professeur';
    
    const confirmed = await confirmAction({
      title: 'Confirmer la suppression',
      message: `Êtes-vous sûr de vouloir supprimer ${teacherName} ? Cette action est irréversible.`,
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      variant: 'danger',
    });

    if (confirmed) {
      try {
        await db.deleteTeacher(id);
        removeTeacher(id);
        showSuccess('Professeur supprimé avec succès');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showError('Erreur lors de la suppression du professeur');
      }
    }
  };

  const handleExportClick = () => {
    setShowExportModal(true);
  };

  const handleConfirmExport = () => {
    if (selectedFormat === 'excel') {
      excelExportService.exportTeachers(teachers);
    } else {
      csvExportService.exportTeachers(teachers);
    }
    setShowExportModal(false);
  };

  const handleDownloadTemplate = (format: 'excel' | 'csv') => {
    if (format === 'excel') {
      excelExportService.downloadTeachersTemplate();
    } else {
      csvExportService.downloadTeachersTemplate();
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
      let importedTeachers;
      
      if (selectedFormat === 'excel') {
        importedTeachers = await excelExportService.importTeachers(file);
      } else {
        importedTeachers = await csvExportService.importTeachers(file);
      }
      
      if (confirm(`Voulez-vous importer ${importedTeachers.length} professeur(s) ?`)) {
        for (const teacher of importedTeachers) {
          const created = await db.createTeacher(teacher);
          addTeacher(created);
        }
        alert(`${importedTeachers.length} professeur(s) importé(s) avec succès !`);
      }
    } catch (error) {
      alert((error as Error).message || 'Erreur lors de l\'import');
    }

    // Reset input
    e.target.value = '';
  };

  const columns = [
    {
      key: 'full_name',
      header: 'Nom complet',
      render: (teacher: Teacher) => getFullName(teacher.first_name, teacher.last_name),
    },
    {
      key: 'role',
      header: 'Rôle',
    },
    {
      key: 'phone',
      header: 'Téléphone',
    },
    {
      key: 'email',
      header: 'Email',
    },
    {
      key: 'salary',
      header: 'Salaire',
      render: (teacher: Teacher) => formatCurrency(teacher.salary),
    },
    {
      key: 'status',
      header: 'Statut',
      render: (teacher: Teacher) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            teacher.status === 'actif'
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {teacher.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (teacher: Teacher) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/teachers/${teacher.id}`);
            }}
            className="text-blue-600 hover:text-blue-800"
            title="Voir les détails"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleOpenModal(teacher);
            }}
            className="text-primary hover:text-primary-600"
            title="Modifier"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(teacher.id!);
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
    <div>
      <Header
        title="Gestion des Professeurs"
        subtitle={`${teachers.length} professeur(s) enregistré(s)`}
        actions={
          <div className="flex gap-2">
            <Button onClick={handleImportClick} variant="ghost" size="sm">
              <Upload size={18} className="mr-2" />
              Importer
            </Button>
            <Button onClick={handleExportClick} variant="ghost" size="sm">
              <Download size={18} className="mr-2" />
              Exporter
            </Button>
            <Button onClick={() => handleOpenModal()} variant="accent">
              <Plus size={18} className="mr-2" />
              Ajouter un professeur
            </Button>
          </div>
        }
      />

      <div className="p-8">
        <Card>
          <Table data={teachers} columns={columns} />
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
        title={editingTeacher ? 'Modifier un professeur' : 'Ajouter un professeur'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Annuler
            </Button>
            <Button variant="accent" onClick={handleSubmit}>
              {editingTeacher ? 'Modifier' : 'Ajouter'}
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
          <Select
            label="Rôle *"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            options={TEACHER_ROLES}
            error={errors.role}
          />
          <Input
            label="Téléphone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            error={errors.phone}
            placeholder="+509 3XXX XXXX"
          />
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={errors.email}
          />
          <Input
            label="Date d'embauche *"
            type="date"
            value={formData.hire_date}
            onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
            error={errors.hire_date}
          />
          <Input
            label="Salaire (HTG) *"
            type="number"
            value={formData.salary}
            onChange={(e) => setFormData({ ...formData, salary: parseFloat(e.target.value) })}
            error={errors.salary}
          />
          <Select
            label="Statut"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'actif' | 'inactif' })}
            options={STATUS_OPTIONS}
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
          <p className="text-gray-600">Sélectionnez le format dans lequel vous souhaitez exporter les professeurs :</p>
          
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
              variant="accent" 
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
              variant="accent" 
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
