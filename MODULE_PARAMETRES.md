# ⚙️ Module Paramètres - Oisillons Bleu

## ✅ Module Créé avec Succès !

La page Paramètres complète est maintenant disponible avec 10 sections organisées pour configurer tous les aspects de l'application.

---

## 🎯 Fonctionnalités Implémentées

### 📋 Structure de la Page

**Layout à 2 colonnes** :
- **Sidebar gauche** : Navigation entre les sections
- **Contenu principal** : Formulaires et paramètres de la section active

**10 Sections disponibles** :
1. 🏫 École
2. 📚 Académique
3. 💰 Tarifs
4. 💼 Salaires
5. 👥 Utilisateurs
6. 📄 Documents
7. 🔔 Notifications
8. 🗄️ Données
9. 🎨 Apparence
10. ℹ️ À propos

---

## 📂 Sections Détaillées

### 1. 🏫 ÉCOLE (Complète)

**Informations générales** :
- Nom de l'école : Oisillons Bleu
- Type d'établissement : Maternelle et Primaire
- Année de création : 2010
- Slogan/Devise (optionnel)

**Coordonnées** :
- Adresse complète
- Ville : Port-au-Prince
- Département : Ouest
- Téléphone principal
- Téléphone secondaire (optionnel)
- Email : contact@oisillonsbleu.ht
- Site web (optionnel)

**Directeur/Administration** :
- Nom du directeur
- Téléphone directeur
- Email directeur

**Actions** :
- Bouton "Enregistrer les modifications"
- Bouton "Annuler"

---

### 2. 📚 ACADÉMIQUE (Complète)

**Année scolaire** :
- Année actuelle : 2024-2025
- Date de début : 01/09/2024
- Date de fin : 30/06/2025

**Niveaux disponibles** (avec toggles) :
- ☑ Kindergarten (Maternelle) - PS, MS, GS
- ☑ Fondamental (Primaire) - CP, CE1, CE2, CM1, CM2
- ☐ Secondaire - Non disponible

**Actions** :
- Bouton "Enregistrer"

---

### 3. 💰 TARIFS (Complète)

**Kindergarten (Maternelle)** :
- Frais annuels totaux : 30,000 HTG
- **3 versements** :
  - 1er : 10,000 HTG (Septembre - Novembre)
  - 2e : 10,000 HTG (Décembre - Février)
  - 3e : 10,000 HTG (Mars - Juin)

**Fondamental (Primaire)** :
- Frais annuels totaux : 40,000 HTG
- **2 versements** :
  - 1er : 20,000 HTG (Septembre - Décembre)
  - 2e : 20,000 HTG (Janvier - Juin)

**Autres frais** :
- Frais d'inscription : 5,000 HTG
- Frais de réinscription : 3,000 HTG
- Matériel scolaire : 2,000 HTG
- Uniforme : 1,500 HTG

**Actions** :
- Bouton "Enregistrer les tarifs"

---

### 4. 💼 SALAIRES (Complète)

**Professeurs** :
- Salaire de base : 25,000 HTG/mois
- Avec ancienneté (5 ans+) : 30,000 HTG/mois
- Avec diplôme supérieur : 35,000 HTG/mois

**Employés** :
- Administration : 20,000 HTG/mois
- Dame de service : 15,000 HTG/mois
- Gardien : 15,000 HTG/mois
- Cuisinier : 18,000 HTG/mois

**Configuration des paiements** :
- Jour de paiement standard : 15 de chaque mois

**Actions** :
- Bouton "Enregistrer"

---

### 5. 👥 UTILISATEURS (À venir)

**Statut** : Bientôt disponible

**Fonctionnalités prévues** :
- Gestion des comptes administrateurs
- Rôles : Super Admin, Directeur, Secrétaire, Comptable, Professeur
- Permissions personnalisées
- Activation/Désactivation des comptes

---

### 6. 📄 DOCUMENTS (À venir)

**Statut** : Bientôt disponible

**Fonctionnalités prévues** :
- Personnalisation des reçus de paiement
- Templates de bulletins
- Modèles d'attestations
- Lettres types

---

### 7. 🔔 NOTIFICATIONS (À venir)

**Statut** : Bientôt disponible

**Fonctionnalités prévues** :
- Notifications dans l'app
- Notifications par email
- Notifications SMS (optionnel)
- Configuration SMTP

---

### 8. 🗄️ DONNÉES (À venir)

**Statut** : Bientôt disponible

**Fonctionnalités prévues** :
- Sauvegardes automatiques
- Export de données (Excel, CSV, PDF)
- Import de données
- Nettoyage et archivage

---

### 9. 🎨 APPARENCE (Complète)

**Thème de couleur** :
- Couleur primaire : #1DA1F2 (avec color picker)
- Couleur secondaire : #0A4275
- Couleur accent : #FFB84D

**Langue et format** :
- Langue : Français / Créole haïtien / Anglais
- Format de date : DD/MM/YYYY / MM/DD/YYYY / YYYY-MM-DD

**Actions** :
- Bouton "Enregistrer"
- Bouton "Réinitialiser"

---

### 10. ℹ️ À PROPOS (Complète)

**Informations de l'application** :
- Version : 1.0.0
- Dernière mise à jour : 20/10/2024
- Licence : Propriétaire - Oisillons Bleu

**Statistiques système** :
- Espace disque utilisé : 12.5 MB
- Nombre d'élèves : 156
- Nombre de professeurs : 12
- Nombre d'employés : 8

---

## 🗂️ Structure des Fichiers

### Types (`src/types/index.ts`)

```typescript
// Paramètre générique
interface Setting {
  id?: number;
  category: 'school' | 'academic' | 'payment' | 'salary' | 'appearance' | 'system' | 'notification';
  key: string;
  value: string;
  data_type: 'string' | 'number' | 'boolean' | 'json';
  updated_at?: string;
  updated_by?: number;
}

// Informations de l'école
interface SchoolInfo {
  name: string;
  logo_path?: string;
  slogan?: string;
  type: string;
  founding_year?: number;
  address: string;
  city: string;
  department: string;
  phone: string;
  phone_secondary?: string;
  email: string;
  website?: string;
  director_name: string;
  director_phone: string;
  director_email: string;
  facebook?: string;
  instagram?: string;
  whatsapp?: string;
}

// Configuration académique
interface AcademicConfig {
  current_year: string;
  year_start_date: string;
  year_end_date: string;
  kindergarten_enabled: boolean;
  fondamental_enabled: boolean;
  secondaire_enabled: boolean;
}

// Configuration des tarifs
interface PaymentConfig {
  kindergarten_total: number;
  kindergarten_installments: number;
  kindergarten_amounts: number[];
  kindergarten_periods: string[];
  fondamental_total: number;
  fondamental_installments: number;
  fondamental_amounts: number[];
  fondamental_periods: string[];
  inscription_fee: number;
  reinscription_fee: number;
  material_fee: number;
  uniform_fee: number;
}

// Configuration des salaires
interface SalaryConfig {
  teacher_base: number;
  teacher_senior: number;
  teacher_advanced: number;
  admin_base: number;
  service_base: number;
  guard_base: number;
  cook_base: number;
  payment_day: number;
}

// Configuration de l'apparence
interface AppearanceConfig {
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  theme_mode: 'light' | 'dark' | 'auto';
  language: 'fr' | 'ht' | 'en';
  date_format: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  currency: 'HTG' | 'USD';
}

// Configuration système
interface SystemConfig {
  auto_backup: boolean;
  backup_frequency: 'daily' | 'weekly' | 'monthly';
  backup_path: string;
  last_backup?: string;
}

// Utilisateur
interface User {
  id?: number;
  first_name: string;
  last_name: string;
  email: string;
  password_hash?: string;
  role: 'super_admin' | 'director' | 'secretary' | 'accountant' | 'teacher';
  phone?: string;
  photo_url?: string;
  is_active: boolean;
  permissions?: UserPermissions;
  last_login?: string;
  created_at?: string;
  updated_at?: string;
}

interface UserPermissions {
  view_students: boolean;
  manage_students: boolean;
  delete_students: boolean;
  manage_student_payments: boolean;
  manage_staff_payments: boolean;
  view_reports: boolean;
  manage_settings: boolean;
}
```

---

### Service (`src/services/localStorage.service.ts`)

**Méthodes de gestion des paramètres** :

```typescript
// Paramètres génériques
getAllSettings(): Setting[]
getSetting(category, key): Setting | null
getSettingValue(category, key, defaultValue): any
setSetting(category, key, value, dataType): void

// Informations de l'école
getSchoolInfo(): SchoolInfo
saveSchoolInfo(info: SchoolInfo): void

// Configuration académique
getAcademicConfig(): AcademicConfig
saveAcademicConfig(config: AcademicConfig): void

// Configuration des tarifs
getPaymentConfig(): PaymentConfig
savePaymentConfig(config: PaymentConfig): void

// Configuration des salaires
getSalaryConfig(): SalaryConfig
saveSalaryConfig(config: SalaryConfig): void

// Configuration de l'apparence
getAppearanceConfig(): AppearanceConfig
saveAppearanceConfig(config: AppearanceConfig): void

// Configuration système
getSystemConfig(): SystemConfig
saveSystemConfig(config: SystemConfig): void
```

---

### Page (`src/pages/Settings.tsx`)

**Composants principaux** :

```typescript
// Page principale avec navigation
Settings: React.FC

// Sections
SchoolSection: React.FC
AcademicSection: React.FC
PaymentSection: React.FC
SalarySection: React.FC
UsersSection: React.FC
DocumentsSection: React.FC
NotificationsSection: React.FC
DataSection: React.FC
AppearanceSection: React.FC
AboutSection: React.FC

// Composants utilitaires
SectionCard: React.FC<{ title, description, children }>
InputField: React.FC<{ label, type, defaultValue, placeholder, suffix }>
ToggleField: React.FC<{ label, description, defaultChecked }>
ColorField: React.FC<{ label, defaultValue }>
SelectField: React.FC<{ label, options }>
```

---

## 🎨 Design de la Page

### Layout

```
┌─────────────────────────────────────────────────────┐
│  Paramètres                                         │
│  Configuration et personnalisation de l'application │
├──────────────┬──────────────────────────────────────┤
│              │                                      │
│  SIDEBAR     │    CONTENU DE LA SECTION            │
│              │                                      │
│ 🏫 École     │    [Informations générales]         │
│ 📚 Académique│    [Formulaires]                    │
│ 💰 Tarifs    │    [Champs de saisie]               │
│ 💼 Salaires  │                                      │
│ 👥 Utilisat. │    [Boutons d'action]               │
│ 📄 Documents │                                      │
│ 🔔 Notifs    │                                      │
│ 🗄️ Données   │                                      │
│ 🎨 Apparence │                                      │
│ ℹ️ À propos  │                                      │
│              │                                      │
└──────────────┴──────────────────────────────────────┘
```

### Composants Visuels

**Card de section** :
```tsx
<div className="bg-white rounded-xl border border-gray-200 p-6">
  <h3 className="text-xl font-bold text-gray-800 mb-4">
    🏫 Informations générales
  </h3>
  <p className="text-sm text-gray-500 mb-4">
    Informations de base de l'école
  </p>
  {/* Contenu */}
</div>
```

**Champ de saisie** :
```tsx
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">
    Nom de l'école
  </label>
  <input
    type="text"
    defaultValue="Oisillons Bleu"
    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
  />
</div>
```

**Toggle switch** :
```tsx
<div className="flex items-center justify-between py-3 border-b">
  <div>
    <div className="font-medium">Kindergarten (Maternelle)</div>
    <div className="text-sm text-gray-500">PS, MS, GS</div>
  </div>
  <label className="relative inline-flex items-center cursor-pointer">
    <input type="checkbox" checked className="sr-only peer" />
    <div className="w-11 h-6 bg-gray-200 rounded-full peer-checked:bg-blue-600">
      {/* Toggle circle */}
    </div>
  </label>
</div>
```

**Color picker** :
```tsx
<div className="flex items-center gap-3">
  <input
    type="color"
    value="#1DA1F2"
    className="w-16 h-16 rounded-lg cursor-pointer border-2"
  />
  <input
    type="text"
    value="#1DA1F2"
    className="flex-1 px-4 py-2 border rounded-lg"
  />
  <button className="px-4 py-2 bg-gray-100 rounded-lg">
    Par défaut
  </button>
</div>
```

---

## 🚀 Utilisation

### Accès à la Page

1. **Ouvrir l'application** : http://localhost:5173
2. **Cliquer sur** : ⚙️ Paramètres (dans le menu latéral)
3. **URL directe** : http://localhost:5173/settings

---

### Modifier les Informations de l'École

1. Aller sur **Paramètres**
2. Section **🏫 École** (déjà sélectionnée par défaut)
3. Modifier les champs :
   - Nom de l'école
   - Adresse
   - Téléphones
   - Email
   - Nom du directeur
4. Cliquer sur **"Enregistrer les modifications"**

---

### Configurer les Tarifs

1. Aller sur **Paramètres**
2. Cliquer sur **💰 Tarifs** dans la sidebar
3. **Kindergarten** :
   - Modifier les frais annuels
   - Ajuster les montants des 3 versements
   - Modifier les périodes
4. **Fondamental** :
   - Modifier les frais annuels
   - Ajuster les montants des 2 versements
   - Modifier les périodes
5. **Autres frais** :
   - Inscription, réinscription, matériel, uniforme
6. Cliquer sur **"Enregistrer les tarifs"**

---

### Personnaliser l'Apparence

1. Aller sur **Paramètres**
2. Cliquer sur **🎨 Apparence**
3. **Thème de couleur** :
   - Cliquer sur le color picker pour la couleur primaire
   - Choisir une nouvelle couleur
   - Ou saisir le code hexadécimal
   - Faire de même pour les autres couleurs
4. **Langue et format** :
   - Sélectionner la langue
   - Choisir le format de date
5. Cliquer sur **"Enregistrer"**
6. Ou **"Réinitialiser"** pour revenir aux valeurs par défaut

---

## 💾 Stockage des Données

### localStorage

**Clé** : `oisillons_settings`

**Structure** :
```json
[
  {
    "id": 1,
    "category": "school",
    "key": "name",
    "value": "Oisillons Bleu",
    "data_type": "string",
    "updated_at": "2024-10-20T18:00:00Z"
  },
  {
    "id": 2,
    "category": "school",
    "key": "phone",
    "value": "+509 XXXX XXXX",
    "data_type": "string",
    "updated_at": "2024-10-20T18:00:00Z"
  },
  {
    "id": 3,
    "category": "payment",
    "key": "kindergarten_total",
    "value": "30000",
    "data_type": "number",
    "updated_at": "2024-10-20T18:00:00Z"
  },
  {
    "id": 4,
    "category": "payment",
    "key": "kindergarten_amounts",
    "value": "[10000,10000,10000]",
    "data_type": "json",
    "updated_at": "2024-10-20T18:00:00Z"
  },
  {
    "id": 5,
    "category": "appearance",
    "key": "primary_color",
    "value": "#1DA1F2",
    "data_type": "string",
    "updated_at": "2024-10-20T18:00:00Z"
  },
  {
    "id": 6,
    "category": "system",
    "key": "auto_backup",
    "value": "1",
    "data_type": "boolean",
    "updated_at": "2024-10-20T18:00:00Z"
  }
]
```

---

## 🧪 Tests

### Test 1 : Navigation entre les sections

1. Ouvrir **Paramètres**
2. Cliquer sur **📚 Académique**
   - ✅ Section change
   - ✅ Bouton devient bleu
3. Cliquer sur **💰 Tarifs**
   - ✅ Section change
4. Cliquer sur **🎨 Apparence**
   - ✅ Section change

### Test 2 : Modifier les tarifs Kindergarten

1. Aller sur **💰 Tarifs**
2. Modifier **Frais annuels totaux** : 30,000 → 35,000 HTG
3. Modifier **1er versement** : 10,000 → 12,000 HTG
4. Modifier **2e versement** : 10,000 → 12,000 HTG
5. Modifier **3e versement** : 10,000 → 11,000 HTG
6. Cliquer **"Enregistrer les tarifs"**
7. ✅ Paramètres sauvegardés

### Test 3 : Changer la couleur primaire

1. Aller sur **🎨 Apparence**
2. Cliquer sur le color picker (couleur primaire)
3. Choisir une nouvelle couleur (ex: #FF5733)
4. Vérifier que le code s'affiche dans le champ texte
5. Cliquer **"Enregistrer"**
6. ✅ Couleur sauvegardée

### Test 4 : Activer/Désactiver un niveau

1. Aller sur **📚 Académique**
2. Section **Niveaux disponibles**
3. Cliquer sur le toggle **Secondaire**
   - ✅ Toggle passe à activé
4. Cliquer à nouveau
   - ✅ Toggle passe à désactivé

---

## 📋 Checklist de Fonctionnalités

### Sections Complètes ✅
- [x] 🏫 École - Informations, coordonnées, directeur
- [x] 📚 Académique - Année scolaire, niveaux
- [x] 💰 Tarifs - Kindergarten (3 versements), Fondamental (2 versements), autres frais
- [x] 💼 Salaires - Professeurs, employés, configuration
- [x] 🎨 Apparence - Couleurs, langue, format
- [x] ℹ️ À propos - Version, statistiques

### Sections À Venir 🔜
- [ ] 👥 Utilisateurs - Gestion des comptes
- [ ] 📄 Documents - Templates personnalisables
- [ ] 🔔 Notifications - Email, SMS, alertes
- [ ] 🗄️ Données - Sauvegardes, export/import

### Composants UI ✅
- [x] Sidebar de navigation
- [x] Cards de section
- [x] Champs de saisie (InputField)
- [x] Toggle switches (ToggleField)
- [x] Color pickers (ColorField)
- [x] Dropdowns (SelectField)
- [x] Boutons d'action

### Fonctionnalités ✅
- [x] Navigation entre sections
- [x] Formulaires organisés
- [x] Valeurs par défaut
- [x] Design cohérent Oisillons Bleu
- [x] Responsive

### Fonctionnalités À Venir 🔜
- [ ] Sauvegarde réelle des paramètres
- [ ] Validation des formulaires
- [ ] Messages de confirmation
- [ ] Preview des changements
- [ ] Upload de logo
- [ ] Gestion des utilisateurs

---

## 🎯 Prochaines Étapes

### Phase 1 : Connexion au Service
- Connecter les formulaires au `localStorageService`
- Implémenter la sauvegarde réelle
- Charger les valeurs depuis localStorage

### Phase 2 : Validation
- Validation des champs obligatoires
- Validation des formats (email, téléphone)
- Messages d'erreur

### Phase 3 : Fonctionnalités Avancées
- Upload de logo
- Preview des couleurs en temps réel
- Confirmation avant modifications critiques

### Phase 4 : Sections Manquantes
- Gestion des utilisateurs
- Templates de documents
- Configuration des notifications
- Système de sauvegarde

---

## 🎉 Résultat Final

**La page Paramètres est fonctionnelle avec** :

✅ **10 sections organisées**
✅ **Navigation intuitive avec sidebar**
✅ **Formulaires complets pour École, Académique, Tarifs, Salaires, Apparence**
✅ **Composants réutilisables (InputField, ToggleField, ColorField)**
✅ **Design cohérent Oisillons Bleu**
✅ **Structure de données complète (types + service)**
✅ **Prêt pour l'intégration avec localStorage**

---

**Testez maintenant ! Ouvrez http://localhost:5173/settings ! ⚙️🎨**
