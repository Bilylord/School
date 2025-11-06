import React, { useState, useEffect, useRef } from 'react';
import { 
  School, 
  GraduationCap, 
  DollarSign, 
  Briefcase, 
  Users, 
  FileText, 
  Bell, 
  Database, 
  Palette, 
  Info,
  Download,
  Upload,
  AlertTriangle,
  X
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Toast } from '@/components/common/Toast';
import { Modal } from '@/components/common/Modal';
import { localStorageService } from '@/services/localStorage.service';
import { dataExportService, ExportData } from '@/services/dataExport.service';
import { authService } from '@/services/auth.service';
import { FirstTimeSetup } from '@/components/common/FirstTimeSetup';
import { SecondaireConfigModal } from '@/components/settings/SecondaireConfigModal';
import { SchoolInfo, AcademicConfig, PaymentConfig, SalaryConfig, AppearanceConfig, LevelConfiguration, User, DocumentTemplate, ReceiptConfig, NotificationConfig } from '@/types';

type SettingsSection = 
  | 'school' 
  | 'academic' 
  | 'payment' 
  | 'salary' 
  | 'users' 
  | 'documents' 
  | 'notifications' 
  | 'data' 
  | 'appearance' 
  | 'about';

const settingsSections = [
  { id: 'school' as const, icon: School, label: 'École', emoji: '🏫' },
  { id: 'academic' as const, icon: GraduationCap, label: 'Académique', emoji: '📚' },
  { id: 'payment' as const, icon: DollarSign, label: 'Tarifs', emoji: '💰' },
  { id: 'salary' as const, icon: Briefcase, label: 'Salaires', emoji: '💼' },
  { id: 'users' as const, icon: Users, label: 'Utilisateurs', emoji: '👥' },
  { id: 'documents' as const, icon: FileText, label: 'Documents', emoji: '📄' },
  { id: 'notifications' as const, icon: Bell, label: 'Notifications', emoji: '🔔' },
  { id: 'data' as const, icon: Database, label: 'Données', emoji: '🗄️' },
  { id: 'appearance' as const, icon: Palette, label: 'Apparence', emoji: '🎨' },
  { id: 'about' as const, icon: Info, label: 'À propos', emoji: 'ℹ️' },
];

export const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SettingsSection>('school');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'school':
        return <SchoolSection onSave={showToast} />;
      case 'academic':
        return <AcademicSection onSave={showToast} />;
      case 'payment':
        return <PaymentSection onSave={showToast} />;
      case 'salary':
        return <SalarySection onSave={showToast} />;
      case 'users':
        return <UsersSection />;
      case 'documents':
        return <DocumentsSection />;
      case 'notifications':
        return <NotificationsSection onSave={showToast} />;
      case 'data':
        return <DataSection onSave={showToast} />;
      case 'appearance':
        return <AppearanceSection />;
      case 'about':
        return <AboutSection />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Paramètres"
        subtitle="Configuration et personnalisation de l'application"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          {/* Sidebar de navigation */}
          <aside className="w-64 flex-shrink-0">
            <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-8">
              <nav className="space-y-1">
                {settingsSections.map((section) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;
                  
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-600 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="text-xl">{section.emoji}</span>
                      <span>{section.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Contenu principal */}
          <main className="flex-1">
            {renderSectionContent()}
          </main>
        </div>
      </div>

      {/* Toast notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

// Section École
interface SchoolSectionProps {
  onSave: (message: string, type?: 'success' | 'error') => void;
}

const SchoolSection: React.FC<SchoolSectionProps> = ({ onSave }) => {
  const [formData, setFormData] = useState<SchoolInfo>(() => localStorageService.getSchoolInfo());
  const [logoPreview, setLogoPreview] = useState<string | null>(formData.logo_path || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: keyof SchoolInfo, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        onSave('Veuillez sélectionner une image', 'error');
        return;
      }

      // Vérifier la taille (max 5MB avant compression)
      if (file.size > 5 * 1024 * 1024) {
        onSave('L\'image ne doit pas dépasser 5 MB', 'error');
        return;
      }

      // Compresser et convertir l'image
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          try {
            // Créer un canvas pour redimensionner
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Limiter la taille max à 500x500 pour le logo
            let width = img.width;
            let height = img.height;
            const maxSize = 500;
            
            if (width > maxSize || height > maxSize) {
              if (width > height) {
                height = (height / width) * maxSize;
                width = maxSize;
              } else {
                width = (width / height) * maxSize;
                height = maxSize;
              }
            }
            
            canvas.width = width;
            canvas.height = height;
            
            // Dessiner l'image redimensionnée
            ctx?.drawImage(img, 0, 0, width, height);
            
            // Convertir en base64 avec compression
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
            
            // Vérifier la taille finale (max 500KB en base64)
            if (compressedBase64.length > 500 * 1024) {
              onSave('L\'image est trop volumineuse même après compression. Utilisez une image plus petite.', 'error');
              return;
            }
            
            setLogoPreview(compressedBase64);
            handleChange('logo_path', compressedBase64);
            onSave('Logo chargé avec succès !', 'success');
          } catch (error) {
            console.error('Erreur lors de la compression:', error);
            onSave('Erreur lors du traitement de l\'image', 'error');
          }
        };
        
        img.onerror = () => {
          onSave('Erreur lors du chargement de l\'image', 'error');
        };
        
        img.src = reader.result as string;
      };
      
      reader.onerror = () => {
        onSave('Erreur lors de la lecture du fichier', 'error');
      };
      
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoPreview(null);
    handleChange('logo_path', '');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = () => {
    try {
      // Vérifier la taille totale avant de sauvegarder
      const dataSize = JSON.stringify(formData).length;
      if (dataSize > 1024 * 1024) { // 1MB
        onSave('Les données sont trop volumineuses. Veuillez utiliser un logo plus petit.', 'error');
        return;
      }
      
      localStorageService.saveSchoolInfo(formData);
      onSave('Informations de l\'école enregistrées avec succès !', 'success');
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      if (error instanceof Error && error.message.includes('quota')) {
        onSave('Espace de stockage insuffisant. Veuillez utiliser un logo plus petit.', 'error');
      } else {
        onSave('Erreur lors de l\'enregistrement. Veuillez réessayer.', 'error');
      }
    }
  };

  const handleCancel = () => {
    const schoolInfo = localStorageService.getSchoolInfo();
    setFormData(schoolInfo);
    setLogoPreview(schoolInfo.logo_path || null);
  };

  return (
    <div className="space-y-6">
      <SectionCard title="🏫 Informations générales" description="Informations de base de l'école">
        <div className="space-y-6">
          {/* Logo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Logo de l'école
            </label>
            <div className="flex items-start gap-6">
              {/* Preview */}
              <div className="flex-shrink-0">
                {logoPreview ? (
                  <div className="relative group">
                    <img 
                      src={logoPreview} 
                      alt="Logo de l'école" 
                      className="w-32 h-32 object-contain border-2 border-gray-300 rounded-lg bg-white p-2"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                    <School size={32} className="text-gray-400" />
                  </div>
                )}
              </div>

              {/* Upload Button */}
              <div className="flex-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <label
                  htmlFor="logo-upload"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-100 cursor-pointer transition-colors"
                >
                  <Upload size={18} />
                  {logoPreview ? 'Changer le logo' : 'Télécharger un logo'}
                </label>
                <p className="text-sm text-gray-500 mt-2">
                  Formats acceptés : JPG, PNG, SVG. Taille max : 5 MB
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Le logo sera automatiquement optimisé et affiché dans le tableau de bord
                </p>
              </div>
            </div>
          </div>

          {/* Other Fields */}
          <div className="grid grid-cols-2 gap-4">
            <InputField 
              label="Nom de l'école" 
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
            <InputField 
              label="Type d'établissement" 
              value={formData.type}
              onChange={(e) => handleChange('type', e.target.value)}
            />
            <InputField 
              label="Année de création" 
              type="number" 
              value={formData.founding_year?.toString() || ''}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '') {
                  handleChange('founding_year', undefined as any);
                } else {
                  const year = parseInt(value);
                  if (!isNaN(year)) {
                    handleChange('founding_year', year);
                  }
                }
              }}
            />
            <InputField 
              label="Slogan/Devise" 
              placeholder="Optionnel"
              value={formData.slogan || ''}
              onChange={(e) => handleChange('slogan', e.target.value)}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="📍 Coordonnées" description="Adresse et contacts">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <InputField 
              label="Adresse complète" 
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
            />
          </div>
          <InputField 
            label="Ville" 
            value={formData.city}
            onChange={(e) => handleChange('city', e.target.value)}
          />
          <InputField 
            label="Département" 
            value={formData.department}
            onChange={(e) => handleChange('department', e.target.value)}
          />
          <InputField 
            label="Téléphone principal" 
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
          />
          <InputField 
            label="Téléphone secondaire" 
            placeholder="Optionnel"
            value={formData.phone_secondary || ''}
            onChange={(e) => handleChange('phone_secondary', e.target.value)}
          />
          <InputField 
            label="Email" 
            type="email" 
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
          />
          <InputField 
            label="Site web" 
            placeholder="www.oisillonsbleu.ht"
            value={formData.website || ''}
            onChange={(e) => handleChange('website', e.target.value)}
          />
        </div>
      </SectionCard>

      <SectionCard title="👨‍💼 Directeur/Administration">
        <div className="grid grid-cols-2 gap-4">
          <InputField 
            label="Nom du directeur"
            value={formData.director_name}
            onChange={(e) => handleChange('director_name', e.target.value)}
          />
          <InputField 
            label="Téléphone"
            value={formData.director_phone}
            onChange={(e) => handleChange('director_phone', e.target.value)}
          />
          <div className="col-span-2">
            <InputField 
              label="Email" 
              type="email"
              value={formData.director_email}
              onChange={(e) => handleChange('director_email', e.target.value)}
            />
          </div>
        </div>
      </SectionCard>

      <div className="flex gap-3">
        <button 
          onClick={handleSave}
          className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"
        >
          Enregistrer les modifications
        </button>
        <button 
          onClick={handleCancel}
          className="px-6 py-2.5 border border-gray-300 hover:bg-gray-50 rounded-lg"
        >
          Annuler
        </button>
      </div>
    </div>
  );
};

// Section Académique
interface AcademicSectionProps {
  onSave: (message: string, type?: 'success' | 'error') => void;
}

const AcademicSection: React.FC<AcademicSectionProps> = ({ onSave }) => {
  const [formData, setFormData] = useState<AcademicConfig>(() => localStorageService.getAcademicConfig());
  const [isKinModalOpen, setIsKinModalOpen] = useState(false);
  const [isFondModalOpen, setIsFondModalOpen] = useState(false);
  const [isSecModalOpen, setIsSecModalOpen] = useState(false);
  const [kinConfig, setKinConfig] = useState(formData.kindergarten_levels || []);
  const [fondConfig, setFondConfig] = useState(formData.fondamental_levels || []);
  const [secConfig, setSecConfig] = useState(formData.secondaire_levels || []);
  const [kinNomenclature, setKinNomenclature] = useState(formData.kindergarten_nomenclature);
  const [fondNomenclature, setFondNomenclature] = useState(formData.fondamental_nomenclature);
  const [secNomenclature, setSecNomenclature] = useState(formData.secondaire_nomenclature || 'standard');

  const handleSave = () => {
    try {
      localStorageService.saveAcademicConfig(formData);
      onSave('Configuration académique enregistrée avec succès !', 'success');
    } catch (error) {
      onSave('Erreur lors de l\'enregistrement', 'error');
    }
  };

  const getKinDisplayName = (levelNum: number) => {
    switch (kinNomenclature) {
      case 'prescolaire': return `P${levelNum}`;
      case 'french': return ['PS', 'MS', 'GS'][levelNum - 1];
      default: return `Kin ${levelNum}`;
    }
  };

  const getFondDisplayName = (levelNum: number) => {
    if (fondNomenclature === 'french') {
      return ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6ème'][levelNum - 1];
    }
    return `${levelNum}AF`;
  };

  const calculateKinTotal = () => {
    return kinConfig.reduce((total, level) => {
      return total + (level.sections.length * level.capacity);
    }, 0);
  };

  const calculateFondTotal = () => {
    return fondConfig.reduce((total, level) => {
      return total + (level.sections.length * level.capacity);
    }, 0);
  };

  const generateKinClasses = () => {
    const classes: string[] = [];
    kinConfig.forEach(level => {
      level.sections.forEach(section => {
        classes.push(`${getKinDisplayName(level.level_number)}-${section}`);
      });
    });
    return classes;
  };

  const generateFondClasses = () => {
    const classes: string[] = [];
    fondConfig.forEach(level => {
      level.sections.forEach(section => {
        classes.push(`${getFondDisplayName(level.level_number)}-${section}`);
      });
    });
    return classes;
  };

  const handleSaveKinConfig = () => {
    setFormData(prev => ({
      ...prev,
      kindergarten_nomenclature: kinNomenclature,
      kindergarten_levels: kinConfig
    }));
    setIsKinModalOpen(false);
    onSave('Configuration Kindergarten mise à jour !', 'success');
  };

  const handleSaveFondConfig = () => {
    setFormData(prev => ({
      ...prev,
      fondamental_nomenclature: fondNomenclature,
      fondamental_levels: fondConfig
    }));
    setIsFondModalOpen(false);
    onSave('Configuration Fondamental mise à jour !', 'success');
  };

  const handleSaveSecConfig = () => {
    setFormData(prev => ({
      ...prev,
      secondaire_nomenclature: secNomenclature,
      secondaire_levels: secConfig
    }));
    setIsSecModalOpen(false);
    onSave('Configuration Secondaire mise à jour !', 'success');
  };

  // Fonctions utilitaires pour Secondaire
  const getSecDisplayName = (level: number) => {
    if (secNomenclature === 'standard') {
      return `${level}AF`;
    } else {
      return ['Rhéto', 'Seconde', 'Philo'][level - 7] || `${level}AF`;
    }
  };

  const generateSecClasses = () => {
    const classes: string[] = [];
    secConfig.forEach(level => {
      level.sections.forEach(section => {
        classes.push(`${getSecDisplayName(level.level_number)}${section}`);
      });
    });
    return classes;
  };

  const calculateSecTotal = () => {
    return secConfig.reduce((sum, level) => sum + (level.sections.length * level.capacity), 0);
  };

  return (
    <div className="space-y-6">
      <SectionCard title="📅 Année scolaire" description="Configuration de l'année en cours">
        <div className="grid grid-cols-3 gap-4">
          <InputField 
            label="Année actuelle" 
            value={formData.current_year}
            onChange={(e) => setFormData(prev => ({ ...prev, current_year: e.target.value }))}
          />
          <InputField 
            label="Date de début" 
            type="date" 
            value={formData.year_start_date}
            onChange={(e) => setFormData(prev => ({ ...prev, year_start_date: e.target.value }))}
          />
          <InputField 
            label="Date de fin" 
            type="date" 
            value={formData.year_end_date}
            onChange={(e) => setFormData(prev => ({ ...prev, year_end_date: e.target.value }))}
          />
        </div>
      </SectionCard>

      <SectionCard title="🎓 Niveaux disponibles">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🧸</span>
              <div>
                <div className="font-medium text-gray-800">Kindergarten (Préscolaire/Maternelle)</div>
                <div className="text-sm text-gray-500">1ère année Kin à 3ème année Kin</div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.kindergarten_enabled}
                onChange={(e) => setFormData(prev => ({ ...prev, kindergarten_enabled: e.target.checked }))}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📖</span>
              <div>
                <div className="font-medium text-gray-800">Fondamental (Primaire)</div>
                <div className="text-sm text-gray-500">1ère AF à 6ème AF</div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.fondamental_enabled}
                onChange={(e) => setFormData(prev => ({ ...prev, fondamental_enabled: e.target.checked }))}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🎓</span>
              <div>
                <div className="font-medium text-gray-800">Secondaire</div>
                <div className="text-sm text-gray-500">7ème AF à 9ème AF / Rhéto à Philo</div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.secondaire_enabled}
                onChange={(e) => setFormData(prev => ({ ...prev, secondaire_enabled: e.target.checked }))}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </SectionCard>

      {/* Configuration Kindergarten */}
      {formData.kindergarten_enabled && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <span className="text-2xl">🧸</span>
              Configuration Kindergarten
            </h3>
            <button 
              onClick={() => setIsKinModalOpen(true)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Modifier
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nomenclature utilisée
            </label>
            <div className="text-sm text-gray-600">
              {kinNomenclature === 'standard' && 'Standard (Kin 1, Kin 2, Kin 3)'}
              {kinNomenclature === 'prescolaire' && 'Préscolaire (P1, P2, P3)'}
              {kinNomenclature === 'french' && 'Français (PS, MS, GS)'}
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Classes configurées ({kinConfig.reduce((sum, l) => sum + l.sections.length, 0)} classes)
            </label>
            {kinConfig.map((level) => (
              <div key={level.level_number} className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex-1 grid grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs text-gray-600">Niveau</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm font-medium">
                      {level.level_number}ère année Kin
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Code court</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm font-medium">
                      {getKinDisplayName(level.level_number)}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Sections</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm">
                      {level.sections.join(', ')}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Capacité/section</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm">
                      {level.capacity}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600">
              <strong>Classes générées :</strong> {generateKinClasses().join(', ')}
              <br />
              <strong>Capacité totale :</strong> {calculateKinTotal()} élèves
            </div>
          </div>
        </div>
      )}

      {/* Configuration Fondamental */}
      {formData.fondamental_enabled && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <span className="text-2xl">📖</span>
              Configuration Fondamental
            </h3>
            <button 
              onClick={() => setIsFondModalOpen(true)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Modifier
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nomenclature utilisée
            </label>
            <div className="text-sm text-gray-600">
              {fondNomenclature === 'standard' && 'Standard (1ère AF à 6ème AF)'}
              {fondNomenclature === 'french' && 'Français (CP, CE1, CE2, CM1, CM2, 6ème)'}
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Classes configurées ({fondConfig.reduce((sum, l) => sum + l.sections.length, 0)} classes)
            </label>
            {fondConfig.map((level) => (
              <div key={level.level_number} className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex-1 grid grid-cols-5 gap-3">
                  <div>
                    <label className="text-xs text-gray-600">Niveau</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm font-medium">
                      {level.level_number}ère AF
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Nom alternatif</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm">
                      {['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6ème'][level.level_number - 1]}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Code court</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm font-medium">
                      {getFondDisplayName(level.level_number)}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Sections</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm">
                      {level.sections.join(', ')}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Capacité/section</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm">
                      {level.capacity}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600">
              <strong>Classes générées :</strong> {generateFondClasses().join(', ')}
              <br />
              <strong>Capacité totale :</strong> {calculateFondTotal()} élèves
            </div>
          </div>
        </div>
      )}

      {/* Configuration Secondaire */}
      {formData.secondaire_enabled && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <span className="text-2xl">🎓</span>
              Configuration Secondaire
            </h3>
            <button 
              onClick={() => setIsSecModalOpen(true)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Modifier
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nomenclature utilisée
            </label>
            <div className="text-sm text-gray-600">
              {secNomenclature === 'standard' && 'Standard (7ème AF à 9ème AF)'}
              {secNomenclature === 'french' && 'Français (Rhéto, Seconde, Philo)'}
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Classes configurées ({secConfig.reduce((sum, l) => sum + l.sections.length, 0)} classes)
            </label>
            {secConfig.map((level) => (
              <div key={level.level_number} className="flex items-center gap-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex-1 grid grid-cols-5 gap-3">
                  <div>
                    <label className="text-xs text-gray-600">Niveau</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm font-medium">
                      {level.level_number}ème AF
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Nom alternatif</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm">
                      {['Rhéto', 'Seconde', 'Philo'][level.level_number - 7]}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Code court</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm font-medium">
                      {getSecDisplayName(level.level_number)}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Sections</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm">
                      {level.sections.join(', ')}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Capacité/section</label>
                    <div className="mt-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm">
                      {level.capacity}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600">
              <strong>Classes générées :</strong> {generateSecClasses().join(', ')}
              <br />
              <strong>Capacité totale :</strong> {calculateSecTotal()} élèves
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button 
          onClick={handleSave}
          className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"
        >
          Enregistrer
        </button>
      </div>

      {/* Modal Kindergarten */}
      {isKinModalOpen && (
        <KindergartenConfigModal
          isOpen={isKinModalOpen}
          onClose={() => setIsKinModalOpen(false)}
          config={kinConfig}
          nomenclature={kinNomenclature}
          onSave={handleSaveKinConfig}
          onConfigChange={setKinConfig}
          onNomenclatureChange={setKinNomenclature}
        />
      )}

      {/* Modal Fondamental */}
      {isFondModalOpen && (
        <FondamentalConfigModal
          isOpen={isFondModalOpen}
          onClose={() => setIsFondModalOpen(false)}
          config={fondConfig}
          nomenclature={fondNomenclature}
          onSave={handleSaveFondConfig}
          onConfigChange={setFondConfig}
          onNomenclatureChange={setFondNomenclature}
        />
      )}

      {/* Modal Secondaire */}
      {isSecModalOpen && (
        <SecondaireConfigModal
          isOpen={isSecModalOpen}
          onClose={() => setIsSecModalOpen(false)}
          config={secConfig}
          nomenclature={secNomenclature}
          onSave={handleSaveSecConfig}
          onConfigChange={setSecConfig}
          onNomenclatureChange={setSecNomenclature}
        />
      )}
    </div>
  );
};

// Section Tarifs
interface PaymentSectionProps {
  onSave: (message: string, type?: 'success' | 'error') => void;
}

const PaymentSection: React.FC<PaymentSectionProps> = ({ onSave }) => {
  const [formData, setFormData] = useState<PaymentConfig>(() => localStorageService.getPaymentConfig());

  const handleSave = () => {
    try {
      localStorageService.savePaymentConfig(formData);
      onSave('Configuration des tarifs enregistrée avec succès !', 'success');
    } catch (error) {
      onSave('Erreur lors de l\'enregistrement', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard title="🧸 Kindergarten (Maternelle)" description="Frais de scolarité - 3 versements">
        <div className="space-y-4">
          <InputField label="Frais annuels totaux" type="number" defaultValue="30000" suffix="HTG" />
          <div className="grid grid-cols-2 gap-4">
            <InputField label="1er versement" type="number" defaultValue="10000" suffix="HTG" />
            <InputField label="Période" defaultValue="Septembre - Novembre" />
            <InputField label="2e versement" type="number" defaultValue="10000" suffix="HTG" />
            <InputField label="Période" defaultValue="Décembre - Février" />
            <InputField label="3e versement" type="number" defaultValue="10000" suffix="HTG" />
            <InputField label="Période" defaultValue="Mars - Juin" />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="🎓 Fondamental (Primaire)" description="Frais de scolarité - 2 versements">
        <div className="space-y-4">
          <InputField label="Frais annuels totaux" type="number" defaultValue="40000" suffix="HTG" />
          <div className="grid grid-cols-2 gap-4">
            <InputField label="1er versement" type="number" defaultValue="20000" suffix="HTG" />
            <InputField label="Période" defaultValue="Septembre - Décembre" />
            <InputField label="2e versement" type="number" defaultValue="20000" suffix="HTG" />
            <InputField label="Période" defaultValue="Janvier - Juin" />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="📝 Autres frais">
        <div className="grid grid-cols-2 gap-4">
          <InputField label="Frais d'inscription" type="number" defaultValue="5000" suffix="HTG" />
          <InputField label="Frais de réinscription" type="number" defaultValue="3000" suffix="HTG" />
          <InputField label="Matériel scolaire" type="number" defaultValue="2000" suffix="HTG" />
          <InputField label="Uniforme" type="number" defaultValue="1500" suffix="HTG" />
        </div>
      </SectionCard>

      <div className="flex gap-3">
        <button 
          onClick={handleSave}
          className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"
        >
          Enregistrer les tarifs
        </button>
      </div>
    </div>
  );
};

// Section Salaires
interface SalarySectionProps {
  onSave: (message: string, type?: 'success' | 'error') => void;
}

const SalarySection: React.FC<SalarySectionProps> = ({ onSave }) => {
  const [formData, setFormData] = useState<SalaryConfig>(() => localStorageService.getSalaryConfig());

  const handleSave = () => {
    try {
      localStorageService.saveSalaryConfig(formData);
      onSave('Configuration des salaires enregistrée avec succès !', 'success');
    } catch (error) {
      onSave('Erreur lors de l\'enregistrement', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard title="👨‍🏫 Professeurs" description="Grille salariale des enseignants">
        <div className="grid grid-cols-2 gap-4">
          <InputField label="Salaire de base" type="number" defaultValue="25000" suffix="HTG/mois" />
          <InputField label="Avec ancienneté (5 ans+)" type="number" defaultValue="30000" suffix="HTG/mois" />
          <div className="col-span-2">
            <InputField label="Avec diplôme supérieur" type="number" defaultValue="35000" suffix="HTG/mois" />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="💼 Employés" description="Grille salariale du personnel">
        <div className="grid grid-cols-2 gap-4">
          <InputField label="Administration" type="number" defaultValue="20000" suffix="HTG/mois" />
          <InputField label="Dame de service" type="number" defaultValue="15000" suffix="HTG/mois" />
          <InputField label="Gardien" type="number" defaultValue="15000" suffix="HTG/mois" />
          <InputField label="Cuisinier" type="number" defaultValue="18000" suffix="HTG/mois" />
        </div>
      </SectionCard>

      <SectionCard title="📅 Configuration des paiements">
        <InputField label="Jour de paiement standard" type="number" defaultValue="15" suffix="de chaque mois" />
      </SectionCard>

      <div className="flex gap-3">
        <button 
          onClick={handleSave}
          className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"
        >
          Enregistrer
        </button>
      </div>
    </div>
  );
};

// Sections simplifiées pour les autres
const UsersSection: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    role: 'secretary' as User['role'],
    phone: '',
    is_active: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    const allUsers = authService.getAllUsers();
    setUsers(allUsers);
  };

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username || '',
        email: user.email,
        password: '',
        role: user.role,
        phone: user.phone || '',
        is_active: user.is_active,
      });
    } else {
      setEditingUser(null);
      setFormData({
        first_name: '',
        last_name: '',
        username: '',
        email: '',
        password: '',
        role: 'secretary',
        phone: '',
        is_active: true,
      });
    }
    setErrors({});
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.first_name.trim()) newErrors.first_name = 'Prénom requis';
    if (!formData.last_name.trim()) newErrors.last_name = 'Nom requis';
    if (!formData.email.trim()) newErrors.email = 'Email requis';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    
    if (!editingUser && !formData.password) {
      newErrors.password = 'Mot de passe requis';
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Minimum 6 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    try {
      if (editingUser) {
        // Mise à jour
        const updates: Partial<User> = {
          first_name: formData.first_name,
          last_name: formData.last_name,
          username: formData.username || undefined,
          email: formData.email,
          role: formData.role,
          phone: formData.phone,
          is_active: formData.is_active,
          permissions: authService.getDefaultPermissions(formData.role),
        };
        authService.updateUser(editingUser.id!, updates);
        
        // Changer le mot de passe si fourni
        if (formData.password) {
          authService.resetPassword(editingUser.id!, formData.password);
        }
      } else {
        // Création
        authService.createUserWithPassword(
          {
            first_name: formData.first_name,
            last_name: formData.last_name,
            username: formData.username || undefined,
            email: formData.email,
            role: formData.role,
            phone: formData.phone,
            is_active: formData.is_active,
            permissions: authService.getDefaultPermissions(formData.role),
          },
          formData.password
        );
      }
      
      loadUsers();
      setIsModalOpen(false);
    } catch (error) {
      setErrors({ submit: (error as Error).message });
    }
  };

  const handleDelete = (user: User) => {
    if (user.id === currentUser?.id) {
      alert('Vous ne pouvez pas supprimer votre propre compte');
      return;
    }

    if (confirm(`Supprimer l'utilisateur ${user.first_name} ${user.last_name} ?`)) {
      try {
        authService.deleteUser(user.id!);
        loadUsers();
      } catch (error) {
        alert((error as Error).message);
      }
    }
  };

  const getRoleBadge = (role: User['role']) => {
    const badges = {
      super_admin: { label: 'Super Admin', color: 'bg-purple-100 text-purple-800' },
      director: { label: 'Directeur', color: 'bg-blue-100 text-blue-800' },
      secretary: { label: 'Secrétaire', color: 'bg-green-100 text-green-800' },
      accountant: { label: 'Comptable', color: 'bg-yellow-100 text-yellow-800' },
      teacher: { label: 'Enseignant', color: 'bg-gray-100 text-gray-800' },
    };
    const badge = badges[role];
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.label}
      </span>
    );
  };

  return (
    <>
      <SectionCard 
        title="👥 Gestion des utilisateurs" 
        description="Gérer les comptes et accès à l'application"
      >
        <div className="space-y-4">
          {/* Message pour la première configuration */}
          {users.length === 0 && <FirstTimeSetup />}

          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              {users.length} utilisateur(s) enregistré(s)
            </p>
            <button
              onClick={() => handleOpenModal()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2"
            >
              <Users size={16} />
              Ajouter un utilisateur
            </button>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Utilisateur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Rôle
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-medium">
                            {user.first_name[0]}{user.last_name[0]}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.first_name} {user.last_name}
                          </div>
                          <div className="text-sm text-gray-500">{user.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleOpenModal(user)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        Modifier
                      </button>
                      {user.id !== currentUser?.id && (
                        <button
                          onClick={() => handleDelete(user)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Supprimer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SectionCard>

      {/* Modal d'ajout/modification */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
        size="lg"
        footer={
          <>
            <button
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              {editingUser ? 'Enregistrer' : 'Créer'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prénom *
              </label>
              <input
                type="text"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              {errors.first_name && (
                <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom *
              </label>
              <input
                type="text"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              {errors.last_name && (
                <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom d'utilisateur
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: jdupont"
              />
              <p className="text-xs text-gray-500 mt-1">
                Optionnel - Pour connexion rapide
              </p>
              {errors.username && (
                <p className="text-red-500 text-xs mt-1">{errors.username}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {editingUser ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe *'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Minimum 6 caractères"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Téléphone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rôle *
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as User['role'] })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="super_admin">Super Admin</option>
                <option value="director">Directeur</option>
                <option value="secretary">Secrétaire</option>
                <option value="accountant">Comptable</option>
                <option value="teacher">Enseignant</option>
              </select>
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="is_active" className="ml-2 block text-sm text-gray-700">
              Compte actif
            </label>
          </div>

          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {errors.submit}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
};

const DocumentsSection: React.FC = () => {
  const [receiptConfig, setReceiptConfig] = useState<ReceiptConfig>(() => {
    const saved = localStorageService.getSettingValue('documents', 'receipt_config');
    return saved || {
      show_logo: true,
      show_school_info: true,
      show_qr_code: false,
      footer_text: 'Merci pour votre confiance',
      header_text: 'REÇU DE PAIEMENT',
      include_signature: true,
      signature_name: '',
      signature_title: 'Directeur(trice)',
      paper_size: 'A4',
      font_family: 'Arial',
      font_size: 12,
    };
  });

  const [templates, setTemplates] = useState<DocumentTemplate[]>(() => {
    const saved = localStorageService.getSettingValue('documents', 'templates');
    return saved || [];
  });

  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<DocumentTemplate | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSaveConfig = () => {
    localStorageService.setSetting('documents', 'receipt_config', receiptConfig);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleSaveTemplate = (template: DocumentTemplate) => {
    const newTemplates = editingTemplate
      ? templates.map(t => t.id === template.id ? template : t)
      : [...templates, { ...template, id: Date.now().toString(), created_at: new Date().toISOString() }];
    
    setTemplates(newTemplates);
    localStorageService.setSetting('documents', 'templates', newTemplates);
    setShowTemplateModal(false);
    setEditingTemplate(null);
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm('Voulez-vous vraiment supprimer ce modèle ?')) {
      const newTemplates = templates.filter(t => t.id !== id);
      setTemplates(newTemplates);
      localStorageService.setSetting('documents', 'templates', newTemplates);
    }
  };

  const defaultTemplates = [
    { type: 'receipt', name: 'Reçu de paiement standard', count: templates.filter(t => t.type === 'receipt').length },
    { type: 'invoice', name: 'Facture', count: templates.filter(t => t.type === 'invoice').length },
    { type: 'certificate', name: 'Certificat de scolarité', count: templates.filter(t => t.type === 'certificate').length },
    { type: 'report_card', name: 'Bulletin scolaire', count: templates.filter(t => t.type === 'report_card').length },
    { type: 'letter', name: 'Lettre administrative', count: templates.filter(t => t.type === 'letter').length },
  ];

  return (
    <>
      <div className="space-y-6">
        {/* Configuration des reçus */}
        <SectionCard title="📄 Configuration des Reçus" description="Personnaliser l'apparence des reçus">
          <div className="space-y-4">
            {/* En-tête et pied de page */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Texte d'en-tête
                </label>
                <input
                  type="text"
                  value={receiptConfig.header_text}
                  onChange={(e) => setReceiptConfig({ ...receiptConfig, header_text: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="REÇU DE PAIEMENT"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Texte de pied de page
                </label>
                <input
                  type="text"
                  value={receiptConfig.footer_text}
                  onChange={(e) => setReceiptConfig({ ...receiptConfig, footer_text: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Merci pour votre confiance"
                />
              </div>
            </div>

            {/* Options d'affichage */}
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-800 mb-3">Options d'affichage</h4>
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={receiptConfig.show_logo}
                    onChange={(e) => setReceiptConfig({ ...receiptConfig, show_logo: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-sm text-gray-700">Afficher le logo de l'école</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={receiptConfig.show_school_info}
                    onChange={(e) => setReceiptConfig({ ...receiptConfig, show_school_info: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-sm text-gray-700">Afficher les informations de l'école</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={receiptConfig.show_qr_code}
                    onChange={(e) => setReceiptConfig({ ...receiptConfig, show_qr_code: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-sm text-gray-700">Inclure un code QR de vérification</span>
                </label>
              </div>
            </div>

            {/* Signature */}
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-800 mb-3">Signature</h4>
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={receiptConfig.include_signature}
                    onChange={(e) => setReceiptConfig({ ...receiptConfig, include_signature: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-sm text-gray-700">Inclure une signature</span>
                </label>

                {receiptConfig.include_signature && (
                  <div className="grid grid-cols-2 gap-3 ml-7">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nom du signataire
                      </label>
                      <input
                        type="text"
                        value={receiptConfig.signature_name}
                        onChange={(e) => setReceiptConfig({ ...receiptConfig, signature_name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Jean Dupont"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Titre
                      </label>
                      <input
                        type="text"
                        value={receiptConfig.signature_title}
                        onChange={(e) => setReceiptConfig({ ...receiptConfig, signature_title: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Directeur(trice)"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Format du document */}
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-800 mb-3">Format du document</h4>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Taille du papier
                  </label>
                  <select
                    value={receiptConfig.paper_size}
                    onChange={(e) => setReceiptConfig({ ...receiptConfig, paper_size: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="A4">A4</option>
                    <option value="Letter">Letter</option>
                    <option value="A5">A5</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Police
                  </label>
                  <select
                    value={receiptConfig.font_family}
                    onChange={(e) => setReceiptConfig({ ...receiptConfig, font_family: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="Arial">Arial</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Helvetica">Helvetica</option>
                    <option value="Courier">Courier</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Taille de police
                  </label>
                  <input
                    type="number"
                    min="8"
                    max="16"
                    value={receiptConfig.font_size}
                    onChange={(e) => setReceiptConfig({ ...receiptConfig, font_size: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            {showSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                ✅ Configuration enregistrée avec succès !
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSaveConfig}
                className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"
              >
                Enregistrer la configuration
              </button>
            </div>
          </div>
        </SectionCard>

        {/* Modèles de documents */}
        <SectionCard title="📋 Modèles de Documents" description="Gérer les modèles de documents">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {defaultTemplates.map((template) => (
                <div
                  key={template.type}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium text-gray-800">{template.name}</h4>
                      <p className="text-sm text-gray-500 mt-1">
                        {template.count} modèle{template.count !== 1 ? 's' : ''} personnalisé{template.count !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      {template.type}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setEditingTemplate({
                        name: template.name,
                        type: template.type as any,
                        content: '',
                        variables: [],
                        is_default: false,
                      });
                      setShowTemplateModal(true);
                    }}
                    className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    + Créer un modèle
                  </button>
                </div>
              ))}
            </div>

            {/* Liste des modèles personnalisés */}
            {templates.length > 0 && (
              <div className="border-t pt-4 mt-4">
                <h4 className="font-medium text-gray-800 mb-3">Modèles personnalisés</h4>
                <div className="space-y-2">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                          {template.type}
                        </span>
                        <span className="font-medium text-gray-800">{template.name}</span>
                        {template.is_default && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                            Par défaut
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingTemplate(template);
                            setShowTemplateModal(true);
                          }}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          Modifier
                        </button>
                        <button
                          onClick={() => handleDeleteTemplate(template.id!)}
                          className="text-sm text-red-600 hover:text-red-700"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        {/* Variables disponibles */}
        <SectionCard title="💡 Variables Disponibles" description="Variables à utiliser dans vos modèles">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900 mb-3">
              Utilisez ces variables dans vos modèles. Elles seront automatiquement remplacées lors de la génération du document :
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{student_name}}'}</code>
              <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{student_id}}'}</code>
              <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{class}}'}</code>
              <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{amount}}'}</code>
              <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{date}}'}</code>
              <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{receipt_number}}'}</code>
              <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{school_name}}'}</code>
              <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{school_address}}'}</code>
              <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{school_phone}}'}</code>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Modal de création/édition de modèle */}
      {showTemplateModal && (
        <TemplateEditorModal
          template={editingTemplate}
          onSave={handleSaveTemplate}
          onClose={() => {
            setShowTemplateModal(false);
            setEditingTemplate(null);
          }}
        />
      )}
    </>
  );
};

// Section Notifications
interface NotificationsSectionProps {
  onSave: (message: string, type?: 'success' | 'error') => void;
}

const NotificationsSection: React.FC<NotificationsSectionProps> = ({ onSave }) => {
  const [formData, setFormData] = useState<NotificationConfig>(() => localStorageService.getNotificationConfig());

  const handleSave = () => {
    try {
      localStorageService.saveNotificationConfig(formData);
      onSave('Configuration des notifications enregistrée avec succès !', 'success');
    } catch (error) {
      onSave('Erreur lors de l\'enregistrement', 'error');
    }
  };

  const handleToggle = (key: keyof NotificationConfig) => {
    setFormData(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNumberChange = (key: keyof NotificationConfig, value: number) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Paramètres généraux */}
      <SectionCard title="⚙️ Paramètres généraux" description="Configuration globale des notifications">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Activer les notifications</div>
              <div className="text-sm text-gray-500">Active ou désactive toutes les notifications</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.enable_notifications}
                onChange={() => handleToggle('enable_notifications')}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Son des notifications</div>
              <div className="text-sm text-gray-500">Jouer un son lors des notifications</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.enable_sound}
                onChange={() => handleToggle('enable_sound')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Notifications bureau</div>
              <div className="text-sm text-gray-500">Afficher les notifications sur le bureau</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.enable_desktop}
                onChange={() => handleToggle('enable_desktop')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
            </label>
          </div>
        </div>
      </SectionCard>

      {/* Notifications de paiement */}
      <SectionCard title="💰 Notifications de paiement" description="Alertes liées aux paiements des élèves">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Rappels de paiement</div>
              <div className="text-sm text-gray-500">Notifier avant l'échéance de paiement</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.payment_reminders}
                onChange={() => handleToggle('payment_reminders')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-yellow-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-600 peer-disabled:opacity-50"></div>
            </label>
          </div>

          {formData.payment_reminders && (
            <div className="ml-4 p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rappeler combien de jours avant l'échéance ?
              </label>
              <input 
                type="number" 
                value={formData.payment_reminder_days}
                onChange={(e) => handleNumberChange('payment_reminder_days', parseInt(e.target.value) || 0)}
                min="1"
                max="30"
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg"
              />
              <span className="ml-2 text-sm text-gray-600">jours</span>
            </div>
          )}

          <div className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Alertes de retard</div>
              <div className="text-sm text-gray-500">Notifier les paiements en retard</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.payment_overdue_alerts}
                onChange={() => handleToggle('payment_overdue_alerts')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600 peer-disabled:opacity-50"></div>
            </label>
          </div>
        </div>
      </SectionCard>

      {/* Notifications académiques */}
      <SectionCard title="📚 Notifications académiques" description="Alertes liées à la scolarité">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Alertes d'absence</div>
              <div className="text-sm text-gray-500">Notifier les absences répétées</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.absence_alerts}
                onChange={() => handleToggle('absence_alerts')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600 peer-disabled:opacity-50"></div>
            </label>
          </div>

          {formData.absence_alerts && (
            <div className="ml-4 p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seuil d'alerte (nombre d'absences)
              </label>
              <input 
                type="number" 
                value={formData.absence_threshold}
                onChange={(e) => handleNumberChange('absence_threshold', parseInt(e.target.value) || 0)}
                min="1"
                max="20"
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg"
              />
              <span className="ml-2 text-sm text-gray-600">absences</span>
            </div>
          )}

          <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Notifications de notes</div>
              <div className="text-sm text-gray-500">Notifier l'ajout de nouvelles notes</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.grade_notifications}
                onChange={() => handleToggle('grade_notifications')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
            </label>
          </div>
        </div>
      </SectionCard>

      {/* Notifications d'anniversaire */}
      <SectionCard title="🎂 Notifications d'anniversaire" description="Rappels pour les anniversaires">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-pink-50 border border-pink-200 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Rappels d'anniversaire</div>
              <div className="text-sm text-gray-500">Notifier les anniversaires à venir</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.birthday_notifications}
                onChange={() => handleToggle('birthday_notifications')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-pink-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600 peer-disabled:opacity-50"></div>
            </label>
          </div>

          {formData.birthday_notifications && (
            <div className="ml-4 p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rappeler combien de jours avant ?
              </label>
              <input 
                type="number" 
                value={formData.birthday_reminder_days}
                onChange={(e) => handleNumberChange('birthday_reminder_days', parseInt(e.target.value) || 0)}
                min="0"
                max="7"
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg"
              />
              <span className="ml-2 text-sm text-gray-600">jours</span>
            </div>
          )}
        </div>
      </SectionCard>

      {/* Notifications système */}
      <SectionCard title="⚡ Notifications système" description="Alertes système et capacité">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Alertes de capacité</div>
              <div className="text-sm text-gray-500">Notifier quand une classe approche sa capacité max</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.low_capacity_alerts}
                onChange={() => handleToggle('low_capacity_alerts')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600 peer-disabled:opacity-50"></div>
            </label>
          </div>

          {formData.low_capacity_alerts && (
            <div className="ml-4 p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seuil d'alerte (pourcentage de capacité)
              </label>
              <input 
                type="number" 
                value={formData.capacity_threshold}
                onChange={(e) => handleNumberChange('capacity_threshold', parseInt(e.target.value) || 0)}
                min="50"
                max="100"
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg"
              />
              <span className="ml-2 text-sm text-gray-600">%</span>
            </div>
          )}

          <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">Nouvelles inscriptions</div>
              <div className="text-sm text-gray-500">Notifier les nouvelles inscriptions d'élèves</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.new_registration_alerts}
                onChange={() => handleToggle('new_registration_alerts')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 peer-disabled:opacity-50"></div>
            </label>
          </div>
        </div>
      </SectionCard>

      {/* Canaux de notification */}
      <SectionCard title="📢 Canaux de notification" description="Moyens d'envoi des notifications">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">📧 Email</div>
              <div className="text-sm text-gray-500">Envoyer les notifications par email</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.email_notifications}
                onChange={() => handleToggle('email_notifications')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">📱 SMS</div>
              <div className="text-sm text-gray-500">Envoyer les notifications par SMS</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.sms_notifications}
                onChange={() => handleToggle('sms_notifications')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">💬 WhatsApp</div>
              <div className="text-sm text-gray-500">Envoyer les notifications via WhatsApp</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.whatsapp_notifications}
                onChange={() => handleToggle('whatsapp_notifications')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 peer-disabled:opacity-50"></div>
            </label>
          </div>
        </div>
      </SectionCard>

      {/* Destinataires */}
      <SectionCard title="👥 Destinataires" description="Qui doit recevoir les notifications">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">👨‍💼 Administrateurs</div>
              <div className="text-sm text-gray-500">Notifier les administrateurs</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.notify_admin}
                onChange={() => handleToggle('notify_admin')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">👨‍🏫 Enseignants</div>
              <div className="text-sm text-gray-500">Notifier les enseignants</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.notify_teachers}
                onChange={() => handleToggle('notify_teachers')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-800">👨‍👩‍👧 Parents</div>
              <div className="text-sm text-gray-500">Notifier les parents d'élèves</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.notify_parents}
                onChange={() => handleToggle('notify_parents')}
                disabled={!formData.enable_notifications}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
            </label>
          </div>
        </div>
      </SectionCard>

      <div className="flex gap-3">
        <button 
          onClick={handleSave}
          className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"
        >
          Enregistrer
        </button>
      </div>
    </div>
  );
};

interface DataSectionProps {
  onSave: (message: string, type?: 'success' | 'error') => void;
}

const DataSection: React.FC<DataSectionProps> = ({ onSave }) => {
  const [stats, setStats] = useState(() => localStorageService.getStats());
  const [lastBackup, setLastBackup] = useState<string | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importData, setImportData] = useState<ExportData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const backup = localStorageService.getSettingValue('system', 'last_backup');
    if (backup) {
      setLastBackup(new Date(backup).toLocaleString('fr-FR'));
    }
  }, []);

  const handleExportAll = () => {
    try {
      dataExportService.exportAllData();
      const newBackupDate = new Date().toLocaleString('fr-FR');
      setLastBackup(newBackupDate);
      onSave('Données exportées avec succès !', 'success');
    } catch (error) {
      onSave('Erreur lors de l\'export des données', 'error');
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        const validation = dataExportService.validateImportFile(data);
        
        if (!validation.valid) {
          onSave(validation.error || 'Fichier invalide', 'error');
          return;
        }

        setImportData(data);
        setShowImportModal(true);
      } catch (error) {
        onSave('Erreur : fichier JSON invalide', 'error');
      }
    };
    reader.readAsText(file);

    // Reset input pour permettre de sélectionner le même fichier
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (!importData) return;

    try {
      await dataExportService.importData(importData);
      setShowImportModal(false);
      onSave('Données importées avec succès ! La page va se recharger...', 'success');
      
      // Recharger après un court délai
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      onSave((error as Error).message || 'Erreur lors de l\'import', 'error');
      setShowImportModal(false);
    }
  };

  return (
    <>
      <SectionCard title="🗄️ Sauvegarde & Données" description="Gérer vos données">
        <div className="space-y-6">
          {/* Statistiques actuelles */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-3">Données actuelles</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Élèves :</span>
                <span className="font-medium">{stats.totalStudents}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Professeurs :</span>
                <span className="font-medium">{stats.totalTeachers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Employés :</span>
                <span className="font-medium">{stats.totalEmployees}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Actifs :</span>
                <span className="font-medium">{stats.activeStudents} élèves</span>
              </div>
            </div>
          </div>

          {/* Actions d'export */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-800">Exporter les données</h4>
            <p className="text-sm text-gray-600">
              Créez une sauvegarde complète de toutes vos données au format JSON.
            </p>
            <button 
              onClick={handleExportAll}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              <Download size={20} />
              Exporter toutes les données
            </button>
          </div>

          {/* Actions d'import */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-800">Importer des données</h4>
            <p className="text-sm text-gray-600">
              Restaurez une sauvegarde précédente. Cette action remplacera toutes les données actuelles.
            </p>
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-yellow-800">
                  <strong>Attention :</strong> L'import remplacera toutes vos données actuelles. 
                  Assurez-vous d'avoir une sauvegarde avant de continuer.
                </div>
              </div>
            </div>
            <button 
              onClick={handleImportClick}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              <Upload size={20} />
              Importer des données
            </button>
            <input 
              ref={fileInputRef}
              type="file" 
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Dernière sauvegarde */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600">
              <strong>Dernière sauvegarde :</strong> {lastBackup || 'Aucune'}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Modal de confirmation d'import */}
      {showImportModal && importData && (
        <Modal 
          isOpen={showImportModal} 
          onClose={() => setShowImportModal(false)}
          title="Confirmer l'import de données"
          size="lg"
        >
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Informations de la sauvegarde</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Date :</span>
                  <span className="font-medium">
                    {new Date(importData.metadata.export_date).toLocaleString('fr-FR')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">École :</span>
                  <span className="font-medium">{importData.metadata.school_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Année scolaire :</span>
                  <span className="font-medium">{importData.metadata.school_year}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-2">Données à importer</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Élèves :</span>
                  <span className="font-medium">{importData.statistics.total_students || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Professeurs :</span>
                  <span className="font-medium">{importData.statistics.total_teachers || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Employés :</span>
                  <span className="font-medium">{importData.statistics.total_employees || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Paiements :</span>
                  <span className="font-medium">{importData.statistics.total_payments || 0}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-800">
                  <strong>Attention :</strong> Cette action remplacera TOUTES vos données actuelles 
                  par celles de cette sauvegarde. Cette action est irréversible.
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setShowImportModal(false)}
                className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
              <button 
                onClick={handleConfirmImport}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg"
              >
                Confirmer l'import
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

const AppearanceSection: React.FC = () => {
  const [formData, setFormData] = useState<AppearanceConfig>(() => localStorageService.getAppearanceConfig());
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    try {
      console.log('💾 Sauvegarde des paramètres d\'apparence:', formData);
      localStorageService.saveAppearanceConfig(formData);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      
      // Déclencher un événement pour recharger le thème
      console.log('📢 Déclenchement de l\'événement theme-changed');
      window.dispatchEvent(new Event('theme-changed'));
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error);
    }
  };

  const handleReset = () => {
    const defaultConfig: AppearanceConfig = {
      primary_color: '#1DA1F2',
      secondary_color: '#0A4275',
      accent_color: '#FFB84D',
      theme_mode: 'light',
      language: 'fr',
      date_format: 'DD/MM/YYYY',
      currency: 'HTG',
    };
    setFormData(defaultConfig);
  };

  return (
    <div className="space-y-6">
      <SectionCard title="🎨 Thème de couleur" description="Personnaliser les couleurs de l'application">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Couleur primaire
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="color"
                value={formData.primary_color}
                onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
              />
              <input
                type="text"
                value={formData.primary_color}
                onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="#1DA1F2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Couleur secondaire
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="color"
                value={formData.secondary_color}
                onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
              />
              <input
                type="text"
                value={formData.secondary_color}
                onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="#0A4275"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Couleur accent
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="color"
                value={formData.accent_color}
                onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
              />
              <input
                type="text"
                value={formData.accent_color}
                onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="#FFB84D"
              />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="🌐 Langue et format">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Langue
            </label>
            <select
              value={formData.language}
              onChange={(e) => setFormData({ ...formData, language: e.target.value as 'fr' | 'ht' | 'en' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="fr">Français</option>
              <option value="ht">Créole haïtien</option>
              <option value="en">Anglais</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Format de date
            </label>
            <select
              value={formData.date_format}
              onChange={(e) => setFormData({ ...formData, date_format: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY (Europe)</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY (US)</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Devise
            </label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value as 'HTG' | 'USD' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="HTG">Gourde haïtienne (HTG)</option>
              <option value="USD">Dollar américain (USD)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mode d'affichage
            </label>
            <select
              value={formData.theme_mode}
              onChange={(e) => setFormData({ ...formData, theme_mode: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="light">Clair</option>
              <option value="dark">Sombre</option>
              <option value="auto">Automatique</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
          ✅ Paramètres d'apparence enregistrés avec succès !
        </div>
      )}

      <div className="flex gap-3">
        <button 
          onClick={handleSave}
          className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"
        >
          Enregistrer
        </button>
        <button 
          onClick={handleReset}
          className="px-6 py-2.5 border border-gray-300 hover:bg-gray-50 rounded-lg"
        >
          Réinitialiser
        </button>
      </div>
    </div>
  );
};

const AboutSection: React.FC = () => (
  <div className="space-y-6">
    <SectionCard title="ℹ️ Informations de l'application">
      <div className="space-y-3 text-sm">
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600">Version</span>
          <span className="font-medium">1.0.0</span>
        </div>
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600">Dernière mise à jour</span>
          <span className="font-medium">20/10/2024</span>
        </div>
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600">Licence</span>
          <span className="font-medium">Propriétaire - Oisillons Bleu</span>
        </div>
      </div>
    </SectionCard>

    <SectionCard title="📊 Statistiques système">
      <div className="space-y-3 text-sm">
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600">Espace disque utilisé</span>
          <span className="font-medium">12.5 MB</span>
        </div>
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600">Nombre d'élèves</span>
          <span className="font-medium">156</span>
        </div>
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600">Nombre de professeurs</span>
          <span className="font-medium">12</span>
        </div>
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600">Nombre d'employés</span>
          <span className="font-medium">8</span>
        </div>
      </div>
    </SectionCard>
  </div>
);

// Modal Components for Academic Configuration
interface KindergartenConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: LevelConfiguration[];
  nomenclature: 'standard' | 'prescolaire' | 'french';
  onSave: () => void;
  onConfigChange: (config: LevelConfiguration[]) => void;
  onNomenclatureChange: (nomenclature: 'standard' | 'prescolaire' | 'french') => void;
}

const KindergartenConfigModal: React.FC<KindergartenConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  nomenclature,
  onSave,
  onConfigChange,
  onNomenclatureChange,
}) => {
  const updateLevel = (levelNum: number, field: 'sections' | 'capacity', value: any) => {
    const newConfig = config.map(level => {
      if (level.level_number === levelNum) {
        if (field === 'sections') {
          return { ...level, sections: value.split(',').map((s: string) => s.trim()).filter(Boolean) };
        }
        return { ...level, [field]: value };
      }
      return level;
    });
    onConfigChange(newConfig);
  };

  const getDisplayName = (levelNum: number) => {
    switch (nomenclature) {
      case 'prescolaire': return `P${levelNum}`;
      case 'french': return ['PS', 'MS', 'GS'][levelNum - 1];
      default: return `Kin ${levelNum}`;
    }
  };

  const generatePreview = () => {
    const classes: string[] = [];
    config.forEach(level => {
      level.sections.forEach(section => {
        classes.push(`${getDisplayName(level.level_number)}-${section}`);
      });
    });
    return classes;
  };

  const totalCapacity = config.reduce((sum, level) => sum + (level.sections.length * level.capacity), 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier la configuration Kindergarten" size="xl">
      <div className="space-y-6">
        {/* Nomenclature Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Nomenclature à utiliser
          </label>
          <div className="space-y-2">
            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="kin_nomenclature" 
                value="standard" 
                checked={nomenclature === 'standard'}
                onChange={(e) => onNomenclatureChange(e.target.value as any)}
                className="w-4 h-4 text-blue-600" 
              />
              <div className="ml-3">
                <div className="font-medium">Standard</div>
                <div className="text-sm text-gray-500">Kin 1, Kin 2, Kin 3</div>
              </div>
            </label>
            
            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="kin_nomenclature" 
                value="prescolaire" 
                checked={nomenclature === 'prescolaire'}
                onChange={(e) => onNomenclatureChange(e.target.value as any)}
                className="w-4 h-4 text-blue-600" 
              />
              <div className="ml-3">
                <div className="font-medium">Préscolaire</div>
                <div className="text-sm text-gray-500">P1, P2, P3 ou Préscolaire 1, 2, 3</div>
              </div>
            </label>
            
            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="kin_nomenclature" 
                value="french" 
                checked={nomenclature === 'french'}
                onChange={(e) => onNomenclatureChange(e.target.value as any)}
                className="w-4 h-4 text-blue-600" 
              />
              <div className="ml-3">
                <div className="font-medium">Système Français</div>
                <div className="text-sm text-gray-500">PS (Petite Section), MS (Moyenne Section), GS (Grande Section)</div>
              </div>
            </label>
          </div>
        </div>

        {/* Level Configuration */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-800">Configuration des niveaux</h4>
          
          {config.map((level) => (
            <div key={level.level_number} className="p-4 border border-blue-200 bg-blue-50 rounded-lg">
              <div className="font-medium text-blue-900 mb-3">{level.level_number}ère année Kindergarten</div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Sections disponibles</label>
                  <input 
                    type="text" 
                    value={level.sections.join(', ')}
                    onChange={(e) => updateLevel(level.level_number, 'sections', e.target.value)}
                    placeholder="A, B, C"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                  />
                  <p className="text-xs text-gray-500 mt-1">Séparer par des virgules</p>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Capacité par section</label>
                  <input 
                    type="number" 
                    value={level.capacity}
                    onChange={(e) => updateLevel(level.level_number, 'capacity', parseInt(e.target.value))}
                    min="10" 
                    max="30"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                  />
                  <p className="text-xs text-gray-500 mt-1">Nombre d'élèves max</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Preview */}
        <div className="p-4 bg-gray-100 rounded-lg">
          <div className="text-sm font-medium text-gray-700 mb-2">Aperçu des classes qui seront générées :</div>
          <div className="flex flex-wrap gap-2">
            {generatePreview().map((className, idx) => (
              <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                {className}
              </span>
            ))}
          </div>
          <div className="mt-2 text-sm text-gray-600">
            <strong>Total :</strong> {generatePreview().length} classes | <strong>Capacité totale :</strong> {totalCapacity} élèves
          </div>
        </div>

        {/* Warning */}
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <div className="font-medium text-yellow-900">Attention</div>
              <div className="text-sm text-yellow-800 mt-1">
                La modification de la nomenclature ou des sections affectera tous les documents et l'affichage dans l'application. 
                Les élèves déjà inscrits resteront dans leurs classes actuelles.
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button 
            type="button" 
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Annuler
          </button>
          <button 
            type="button"
            onClick={onSave}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            Enregistrer les modifications
          </button>
        </div>
      </div>
    </Modal>
  );
};

interface FondamentalConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: LevelConfiguration[];
  nomenclature: 'standard' | 'french';
  onSave: () => void;
  onConfigChange: (config: LevelConfiguration[]) => void;
  onNomenclatureChange: (nomenclature: 'standard' | 'french') => void;
}

const FondamentalConfigModal: React.FC<FondamentalConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  nomenclature,
  onSave,
  onConfigChange,
  onNomenclatureChange,
}) => {
  const updateLevel = (levelNum: number, field: 'sections' | 'capacity', value: any) => {
    const newConfig = config.map(level => {
      if (level.level_number === levelNum) {
        if (field === 'sections') {
          return { ...level, sections: value.split(',').map((s: string) => s.trim()).filter(Boolean) };
        }
        return { ...level, [field]: value };
      }
      return level;
    });
    onConfigChange(newConfig);
  };

  const getDisplayName = (levelNum: number) => {
    if (nomenclature === 'french') {
      return ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6ème'][levelNum - 1];
    }
    return `${levelNum}AF`;
  };

  const getAlternativeName = (levelNum: number) => {
    return ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6ème année'][levelNum - 1];
  };

  const generatePreview = () => {
    const classes: string[] = [];
    config.forEach(level => {
      level.sections.forEach(section => {
        classes.push(`${getDisplayName(level.level_number)}-${section}`);
      });
    });
    return classes;
  };

  const totalCapacity = config.reduce((sum, level) => sum + (level.sections.length * level.capacity), 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier la configuration Fondamental" size="xl">
      <div className="space-y-6">
        {/* Nomenclature Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Nomenclature à utiliser
          </label>
          <div className="space-y-2">
            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="fond_nomenclature" 
                value="standard" 
                checked={nomenclature === 'standard'}
                onChange={(e) => onNomenclatureChange(e.target.value as any)}
                className="w-4 h-4 text-blue-600" 
              />
              <div className="ml-3">
                <div className="font-medium">Standard (Système haïtien)</div>
                <div className="text-sm text-gray-500">1ère AF, 2ème AF, 3ème AF, 4ème AF, 5ème AF, 6ème AF</div>
              </div>
            </label>
            
            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="fond_nomenclature" 
                value="french" 
                checked={nomenclature === 'french'}
                onChange={(e) => onNomenclatureChange(e.target.value as any)}
                className="w-4 h-4 text-blue-600" 
              />
              <div className="ml-3">
                <div className="font-medium">Système Français</div>
                <div className="text-sm text-gray-500">CP, CE1, CE2, CM1, CM2, 6ème année</div>
              </div>
            </label>
          </div>
        </div>

        {/* Level Configuration */}
        <div className="max-h-96 overflow-y-auto space-y-4 pr-2">
          <h4 className="font-semibold text-gray-800 sticky top-0 bg-white py-2">
            Configuration des 6 niveaux
          </h4>
          
          {config.map((level) => (
            <div key={level.level_number} className="p-4 border border-green-200 bg-green-50 rounded-lg">
              <div className="font-medium text-green-900 mb-3">
                {level.level_number}ère AF (Année Fondamentale) - {getAlternativeName(level.level_number)}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Sections disponibles</label>
                  <input 
                    type="text" 
                    value={level.sections.join(', ')}
                    onChange={(e) => updateLevel(level.level_number, 'sections', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Capacité par section</label>
                  <input 
                    type="number" 
                    value={level.capacity}
                    onChange={(e) => updateLevel(level.level_number, 'capacity', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Preview */}
        <div className="p-4 bg-gray-100 rounded-lg">
          <div className="text-sm font-medium text-gray-700 mb-2">Aperçu des classes qui seront générées :</div>
          <div className="flex flex-wrap gap-2">
            {generatePreview().map((className, idx) => (
              <span key={idx} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                {className}
              </span>
            ))}
          </div>
          <div className="mt-2 text-sm text-gray-600">
            <strong>Total :</strong> {generatePreview().length} classes | <strong>Capacité totale :</strong> {totalCapacity} élèves
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button 
            type="button" 
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Annuler
          </button>
          <button 
            type="button"
            onClick={onSave}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            Enregistrer les modifications
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Composants utilitaires
interface SectionCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

const SectionCard: React.FC<SectionCardProps> = ({ title, description, children }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    <div className="mb-4">
      <h3 className="text-xl font-bold text-gray-800">{title}</h3>
      {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
    </div>
    {children}
  </div>
);

interface InputFieldProps {
  label: string;
  type?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  suffix?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const InputField: React.FC<InputFieldProps> = ({ label, type = 'text', value, defaultValue, placeholder, suffix, onChange }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <div className="relative">
      <input
        type={type}
        value={value}
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={onChange}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
      {suffix && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
          {suffix}
        </span>
      )}
    </div>
  </div>
);

interface ToggleFieldProps {
  label: string;
  description?: string;
  defaultChecked?: boolean;
}

const ToggleField: React.FC<ToggleFieldProps> = ({ label, description, defaultChecked }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-100">
    <div>
      <div className="font-medium text-gray-800">{label}</div>
      {description && <div className="text-sm text-gray-500">{description}</div>}
    </div>
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" defaultChecked={defaultChecked} className="sr-only peer" />
      <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
    </label>
  </div>
);

// Modal d'édition de modèle
interface TemplateEditorModalProps {
  template: DocumentTemplate | null;
  onSave: (template: DocumentTemplate) => void;
  onClose: () => void;
}

const TemplateEditorModal: React.FC<TemplateEditorModalProps> = ({ template, onSave, onClose }) => {
  const [formData, setFormData] = useState<DocumentTemplate>(() => template || {
    name: '',
    type: 'receipt',
    content: '',
    variables: [],
    is_default: false,
  });

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.content.trim()) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    onSave(formData);
  };

  const templateExamples = {
    receipt: `REÇU DE PAIEMENT N° {{receipt_number}}

École: {{school_name}}
Adresse: {{school_address}}
Téléphone: {{school_phone}}

Date: {{date}}

Reçu de: {{student_name}} (ID: {{student_id}})
Classe: {{class}}

Montant payé: {{amount}} HTG

Pour: Frais de scolarité

Signature: _________________`,
    
    certificate: `CERTIFICAT DE SCOLARITÉ

L'école {{school_name}} certifie que l'élève:

Nom: {{student_name}}
ID: {{student_id}}
Classe: {{class}}

est régulièrement inscrit(e) et suit les cours pour l'année scolaire en cours.

Fait à {{school_address}}, le {{date}}

Signature: _________________`,
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={template?.id ? 'Modifier le modèle' : 'Créer un modèle'}
      size="xl"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du modèle *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Ex: Reçu standard"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de document *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="receipt">Reçu de paiement</option>
              <option value="invoice">Facture</option>
              <option value="certificate">Certificat de scolarité</option>
              <option value="report_card">Bulletin scolaire</option>
              <option value="letter">Lettre administrative</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contenu du modèle *
          </label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            rows={15}
            placeholder="Entrez le contenu du modèle. Utilisez les variables comme {{student_name}}, {{amount}}, etc."
          />
          <p className="text-xs text-gray-500 mt-1">
            Utilisez les variables entre accolades doubles: {'{{'} variable {'}}'} 
          </p>
        </div>

        {/* Exemples de modèles */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-sm font-medium text-blue-900 mb-2">💡 Exemples de modèles</p>
          <div className="flex gap-2">
            {formData.type === 'receipt' && (
              <button
                onClick={() => setFormData({ ...formData, content: templateExamples.receipt })}
                className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Utiliser le modèle de reçu
              </button>
            )}
            {formData.type === 'certificate' && (
              <button
                onClick={() => setFormData({ ...formData, content: templateExamples.certificate })}
                className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Utiliser le modèle de certificat
              </button>
            )}
          </div>
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.is_default}
            onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
            className="w-4 h-4 text-blue-600 rounded"
          />
          <span className="text-sm text-gray-700">Définir comme modèle par défaut</span>
        </label>

        <div className="flex gap-3 pt-4 border-t">
          <button
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
          >
            {template?.id ? 'Mettre à jour' : 'Créer'}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-300 hover:bg-gray-50 rounded-lg"
          >
            Annuler
          </button>
        </div>
      </div>
    </Modal>
  );
};
