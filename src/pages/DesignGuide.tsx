import React, { useState } from 'react';
import { Home, Users, GraduationCap, Briefcase, DollarSign, Settings, FileText, Download, Upload, Search, Plus, Edit, Trash2, Eye, Filter, Calendar, Phone, Mail } from 'lucide-react';

const DesignGuide = () => {
  const [activeTab, setActiveTab] = useState('colors');

  const colors = {
    primary: { name: 'Bleu Primaire', hex: '#1DA1F2', usage: 'Boutons principaux, liens, éléments actifs' },
    secondary: { name: 'Bleu Marine', hex: '#0A4275', usage: 'Titres, bordures, navigation' },
    accent: { name: 'Orange Chaleureux', hex: '#FFB84D', usage: 'Alertes, badges, highlights' },
    success: { name: 'Vert Succès', hex: '#10B981', usage: 'Messages de confirmation' },
    danger: { name: 'Rouge Danger', hex: '#EF4444', usage: 'Suppressions, erreurs' },
    background: { name: 'Gris Très Clair', hex: '#F8FAFC', usage: 'Fond de page' },
    surface: { name: 'Blanc', hex: '#FFFFFF', usage: 'Cards, modals' },
    text: { name: 'Gris Foncé', hex: '#1E293B', usage: 'Texte principal' }
  };

  const menuItems = [
    { icon: Home, label: 'Tableau de bord', route: '/dashboard' },
    { icon: Users, label: 'Élèves', route: '/students', badge: '156' },
    { icon: GraduationCap, label: 'Professeurs', route: '/teachers', badge: '12' },
    { icon: Briefcase, label: 'Employés', route: '/employees', badge: '8' },
    { icon: DollarSign, label: 'Paiements', route: '/payments' },
    { icon: Settings, label: 'Paramètres', route: '/settings' }
  ];

  const studentFields = [
    { name: 'Code NISU', type: 'text', required: true, placeholder: '123456' },
    { name: 'Nom', type: 'text', required: true, placeholder: 'Dupont' },
    { name: 'Prénom', type: 'text', required: true, placeholder: 'Jean' },
    { name: 'Classe', type: 'select', required: true, options: ['CP-A', 'CP-B', 'CE1-A', 'CE1-B'] },
    { name: 'Date de naissance', type: 'date', required: true },
    { name: 'Nom du père', type: 'text', required: false },
    { name: 'Nom de la mère', type: 'text', required: false },
    { name: 'Téléphone responsable', type: 'tel', required: true, placeholder: '+509 3XXX XXXX' }
  ];

  const ComponentCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800">{title}</h3>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
              <div className="text-4xl">🐦</div>
            </div>
            <div>
              <h1 className="text-3xl font-bold">Oisillons Bleu</h1>
              <p className="text-blue-100">Guide Design & Architecture</p>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-2 mt-6">
            {['colors', 'components', 'layout', 'database'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-white text-blue-600'
                    : 'bg-blue-500/30 text-white hover:bg-blue-500/50'
                }`}
              >
                {tab === 'colors' && '🎨 Couleurs'}
                {tab === 'components' && '🧩 Composants'}
                {tab === 'layout' && '📐 Layout'}
                {tab === 'database' && '💾 Base de données'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* PALETTE DE COULEURS */}
        {activeTab === 'colors' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Palette de couleurs</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(colors).map(([key, color]) => (
                <div key={key} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                  <div 
                    className="h-32 flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: color.hex }}
                  >
                    {color.hex}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-800">{color.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{color.usage}</p>
                    <div className="mt-3 p-2 bg-gray-50 rounded font-mono text-xs">
                      {key}: &apos;{color.hex}&apos;
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <ComponentCard title="Configuration Tailwind">
              <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-xs overflow-x-auto">
{`// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#1DA1F2',
        secondary: '#0A4275',
        accent: '#FFB84D',
      }
    }
  }
}`}
              </pre>
            </ComponentCard>
          </div>
        )}

        {/* COMPOSANTS */}
        {activeTab === 'components' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Composants UI</h2>

            <ComponentCard title="Boutons">
              <div className="flex flex-wrap gap-3">
                <button className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2">
                  <Plus size={18} />
                  Ajouter
                </button>
                <button className="px-6 py-2.5 bg-gray-800 hover:bg-gray-900 text-white rounded-lg font-medium transition-colors">
                  Secondaire
                </button>
                <button className="px-6 py-2.5 bg-orange-400 hover:bg-orange-500 text-white rounded-lg font-medium transition-colors">
                  Accent
                </button>
                <button className="px-6 py-2.5 border-2 border-blue-500 text-blue-500 hover:bg-blue-50 rounded-lg font-medium transition-colors">
                  Outline
                </button>
                <button className="px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            </ComponentCard>

            <ComponentCard title="Cards">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white rounded-xl p-6">
                  <Users size={32} className="mb-3" />
                  <div className="text-3xl font-bold">156</div>
                  <div className="text-blue-100">Élèves inscrits</div>
                </div>
                <div className="bg-gradient-to-br from-orange-400 to-amber-500 text-white rounded-xl p-6">
                  <GraduationCap size={32} className="mb-3" />
                  <div className="text-3xl font-bold">12</div>
                  <div className="text-orange-100">Professeurs</div>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-emerald-500 text-white rounded-xl p-6">
                  <Briefcase size={32} className="mb-3" />
                  <div className="text-3xl font-bold">8</div>
                  <div className="text-green-100">Employés</div>
                </div>
              </div>
            </ComponentCard>

            <ComponentCard title="Formulaire - Élève">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {studentFields.slice(0, 4).map((field, i) => (
                  <div key={i}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {field.name}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    {field.type === 'select' ? (
                      <select className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <option>Sélectionner...</option>
                        {field.options?.map(opt => <option key={opt}>{opt}</option>)}
                      </select>
                    ) : (
                      <input
                        type={field.type}
                        placeholder={field.placeholder}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  </div>
                ))}
              </div>
            </ComponentCard>

            <ComponentCard title="Table de données">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Code NISU</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Nom complet</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Classe</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Statut</th>
                      <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {['Jean Dupont', 'Marie Martin', 'Pierre Laurent'].map((name, i) => (
                      <tr key={i} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                        <td className="px-4 py-3 text-sm text-gray-600">{123456 + i}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-800">{name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">CP-A</td>
                        <td className="px-4 py-3">
                          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                            Actif
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex gap-2 justify-end">
                            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                              <Eye size={16} className="text-gray-600" />
                            </button>
                            <button className="p-2 hover:bg-blue-50 rounded-lg transition-colors">
                              <Edit size={16} className="text-blue-600" />
                            </button>
                            <button className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                              <Trash2 size={16} className="text-red-600" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ComponentCard>
          </div>
        )}

        {/* LAYOUT */}
        {activeTab === 'layout' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Structure Layout</h2>

            <ComponentCard title="Navigation Sidebar">
              <div className="flex gap-6">
                <div className="w-64 bg-gray-800 rounded-xl p-4 text-white">
                  <div className="flex items-center gap-3 mb-8 pb-6 border-b border-gray-700">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      🐦
                    </div>
                    <div>
                      <div className="font-bold">Oisillons Bleu</div>
                      <div className="text-xs text-gray-400">Admin</div>
                    </div>
                  </div>
                  
                  <nav className="space-y-1">
                    {menuItems.map((item, i) => (
                      <div
                        key={i}
                        className={`flex items-center justify-between px-4 py-3 rounded-lg cursor-pointer transition-colors ${
                          i === 0 ? 'bg-blue-600' : 'hover:bg-gray-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon size={20} />
                          <span className="text-sm font-medium">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="px-2 py-0.5 bg-orange-500 text-xs rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    ))}
                  </nav>
                </div>

                <div className="flex-1">
                  <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <h3 className="text-xl font-bold text-gray-800">Tableau de bord</h3>
                      </div>
                      <div className="flex items-center gap-3">
                        <button className="p-2 hover:bg-gray-100 rounded-lg">
                          <Search size={20} className="text-gray-600" />
                        </button>
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-semibold">AD</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-center text-gray-400 py-12 bg-white rounded-xl border-2 border-dashed border-gray-200">
                    Contenu de la page
                  </div>
                </div>
              </div>
            </ComponentCard>

            <ComponentCard title="Barre d'actions">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type="text"
                        placeholder="Rechercher un élève..."
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-80 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2">
                      <Filter size={18} />
                      Filtrer
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2">
                      <Upload size={18} />
                      Importer
                    </button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2">
                      <Download size={18} />
                      Exporter
                    </button>
                    <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg flex items-center gap-2">
                      <Plus size={18} />
                      Nouvel élève
                    </button>
                  </div>
                </div>
              </div>
            </ComponentCard>
          </div>
        )}

        {/* BASE DE DONNÉES */}
        {activeTab === 'database' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Structure Base de données</h2>

            <ComponentCard title="Schéma SQLite">
              <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-xs overflow-x-auto">
{`-- Table Élèves
CREATE TABLE students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nisu_code TEXT UNIQUE NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_of_birth DATE NOT NULL,
    class TEXT NOT NULL,
    father_name TEXT,
    mother_name TEXT,
    guardian_phone TEXT NOT NULL,
    enrollment_date DATE DEFAULT CURRENT_DATE,
    status TEXT DEFAULT 'actif',
    photo_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Table Professeurs
CREATE TABLE teachers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    subject TEXT,
    phone TEXT,
    email TEXT,
    hire_date DATE,
    salary REAL,
    status TEXT DEFAULT 'actif',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Table Employés
CREATE TABLE employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    role TEXT NOT NULL,
    phone TEXT,
    hire_date DATE,
    salary REAL,
    status TEXT DEFAULT 'actif',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Table Paiements
CREATE TABLE payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    person_type TEXT NOT NULL,
    person_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    payment_date DATE NOT NULL,
    payment_method TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index pour optimisation
CREATE INDEX idx_students_nisu ON students(nisu_code);
CREATE INDEX idx_students_class ON students(class);
CREATE INDEX idx_payments_person ON payments(person_type, person_id);`}
              </pre>
            </ComponentCard>

            <ComponentCard title="Format Import CSV - Élèves">
              <div className="space-y-4">
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                  <div className="font-semibold text-blue-900 mb-2">Format attendu:</div>
                  <code className="text-sm text-blue-800">
                    Code NISU,Nom,Prénom,Classe,Date de naissance,Nom père,Nom mère,Numéro responsable
                  </code>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="font-semibold text-gray-700 mb-2">Exemple:</div>
                  <div className="font-mono text-xs space-y-1">
                    <div>123456,Dupont,Jean,CP-A,15/08/2018,Pierre Dupont,Marie Dupont,+509 3XXX XXXX</div>
                    <div>123457,Martin,Sophie,CP-B,22/03/2018,Luc Martin,Anne Martin,+509 3YYY YYYY</div>
                  </div>
                </div>
              </div>
            </ComponentCard>

            <ComponentCard title="Format Import - Professeurs/Employés">
              <div className="space-y-4">
                <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded">
                  <div className="font-semibold text-orange-900 mb-2">Format attendu:</div>
                  <code className="text-sm text-orange-800">
                    Nom,Prénom,Rôle,Salaire,Téléphone,Email
                  </code>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="font-semibold text-gray-700 mb-2">Exemple:</div>
                  <div className="font-mono text-xs space-y-1">
                    <div>Martin,Sophie,Professeur,25000,+509 3XXX XXXX,sophie.m@ecole.ht</div>
                    <div>Durand,Pierre,Administration,20000,+509 3YYY YYYY,pierre.d@ecole.ht</div>
                  </div>
                </div>
              </div>
            </ComponentCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default DesignGuide;
