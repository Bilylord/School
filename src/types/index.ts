// Types pour la gestion des utilisateurs
export type UserRole = 'super_admin' | 'director' | 'teacher' | 'secretary' | 'accountant';

export interface Permission {
  id: string;
  name: string;
  description: string;
  category: 'students' | 'teachers' | 'employees' | 'payments' | 'reports' | 'settings' | 'users';
}

export interface RolePermissions {
  role: UserRole;
  permissions: string[];
}

export interface LoginSession {
  id?: number;
  user_id: number;
  login_time: string;
  logout_time?: string;
  ip_address?: string;
  user_agent?: string;
  is_active: boolean;
}

export interface LoginHistory {
  id?: number;
  user_id: number;
  username: string;
  login_time: string;
  logout_time?: string;
  duration?: number; // en minutes
  ip_address?: string;
  success: boolean;
  failure_reason?: string;
}

// Types pour les élèves
export interface Student {
  id?: number;
  nisu_code: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: 'garçon' | 'fille';
  class: string;
  father_name?: string;
  mother_name?: string;
  guardian_phone?: string;
  enrollment_date: string;
  status: 'actif' | 'inactif';
  photo_url?: string;
  created_at?: string;
  updated_at?: string;
}

// Types pour les professeurs
export interface Teacher {
  id?: number;
  first_name: string;
  last_name: string;
  role: string;
  phone?: string;
  email?: string;
  hire_date: string;
  salary: number;
  status: 'actif' | 'inactif';
  photo_url?: string;
  created_at?: string;
  updated_at?: string;
}

// Types pour les employés
export interface Employee {
  id?: number;
  first_name: string;
  last_name: string;
  role: string;
  phone?: string;
  hire_date: string;
  salary: number;
  status: 'actif' | 'inactif';
  photo_url?: string;
  created_at?: string;
  updated_at?: string;
}

// Types pour les paiements mensuels
export interface MonthlyPayment {
  id?: number;
  person_type: 'teacher' | 'employee';
  person_id: number;
  year: number;
  month: number; // 1-12 (1=Janvier)
  amount: number;
  payment_date: string;
  payment_method?: 'especes' | 'virement' | 'cheque' | 'mobile_money';
  notes?: string;
  is_paid: boolean;
  created_at?: string;
  updated_at?: string;
}

// Statut de paiement pour une personne
export interface PaymentStatus {
  person: Teacher | Employee;
  isPaid: boolean;
  payment?: MonthlyPayment;
}

// Statistiques de paiement
export interface PaymentStats {
  totalToPay: number;
  totalPaid: number;
  remaining: number;
  paidCount: number;
  totalCount: number;
  percentage: number;
}

// Types pour les paiements élèves (scolarité)
export interface SchoolYearConfig {
  id?: number;
  school_year: string; // '2024-2025'
  level: 'kindergarten' | 'fondamental';
  total_amount: number;
  number_of_payments: 2 | 3;
  payment_1_amount: number;
  payment_2_amount: number;
  payment_3_amount?: number;
  payment_1_period: string;
  payment_2_period: string;
  payment_3_period?: string;
  created_at?: string;
}

export interface StudentPayment {
  id?: number;
  student_id: number;
  school_year: string;
  payment_number: 1 | 2 | 3;
  amount: number;
  expected_amount: number;
  payment_date: string;
  payment_method?: 'especes' | 'virement' | 'cheque' | 'mobile_money' | 'carte';
  receipt_number?: string;
  notes?: string;
  is_partial: boolean;
  recorded_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PaymentInfo {
  number: 1 | 2 | 3;
  period: string;
  expectedAmount: number;
  isPaid: boolean;
  paymentDate?: string;
  amountPaid?: number;
  method?: string;
  receiptNumber?: string;
  isPartial?: boolean;
  notes?: string;
}

export interface StudentPaymentStatus {
  student: Student;
  schoolYear: string;
  level: 'kindergarten' | 'fondamental';
  totalAmount: number;
  paidAmount: number;
  paymentPlan: {
    numberOfPayments: 2 | 3;
    payments: PaymentInfo[];
  };
  progress: number; // 0-100%
  status: 'up-to-date' | 'partial' | 'late' | 'none';
}

export interface StudentPaymentStats {
  totalStudents: number;
  kindergartenCount: number;
  fondamentalCount: number;
  totalExpected: number;
  totalCollected: number;
  collectionRate: number;
  upToDateCount: number;
  partialCount: number;
  lateCount: number;
  noneCount: number;
}

// Types pour les statistiques
export interface Stats {
  students: number;
  teachers: number;
  employees: number;
}

export interface ClassDistribution {
  class: string;
  count: number;
}

// Types pour les paramètres système
export interface Setting {
  id?: number;
  category: 'school' | 'academic' | 'payment' | 'salary' | 'appearance' | 'system' | 'notification' | 'documents';
  key: string;
  value: string;
  data_type: 'string' | 'number' | 'boolean' | 'json';
  updated_at?: string;
  updated_by?: number;
}

export interface SchoolInfo {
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

// Academic Level Types
export interface AcademicLevel {
  id?: number;
  level_type: 'kindergarten' | 'fondamental';
  level_number: number; // 1-3 for Kindergarten, 1-6 for Fondamental
  official_name: string; // '1ère année Kindergarten', '1ère AF'
  short_code: string; // 'Kin 1', '1AF'
  alternative_name?: string; // 'PS', 'CP', 'CE1', etc.
  display_name: string;
  order_index: number;
  is_active: boolean;
  created_at?: string;
}

export interface ClassConfig {
  id?: number;
  level_id: number; // FK to AcademicLevel
  section: string; // 'A', 'B', 'C'
  class_name: string; // 'Kin 1-A', '1AF-A'
  capacity: number;
  current_students: number;
  room_number?: string;
  teacher_id?: number;
  is_active: boolean;
  school_year: string;
  created_at?: string;
}

export interface LevelConfiguration {
  level_number: number;
  sections: string[]; // ['A', 'B']
  capacity: number;
}

export interface AcademicConfig {
  current_year: string;
  year_start_date: string;
  year_end_date: string;
  kindergarten_enabled: boolean;
  fondamental_enabled: boolean;
  secondaire_enabled: boolean;
  kindergarten_nomenclature: 'standard' | 'prescolaire' | 'french';
  fondamental_nomenclature: 'standard' | 'french';
  secondaire_nomenclature: 'standard' | 'french';
  kindergarten_levels?: LevelConfiguration[];
  fondamental_levels?: LevelConfiguration[];
  secondaire_levels?: LevelConfiguration[];
}

export interface PaymentConfig {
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

export interface SalaryConfig {
  teacher_base: number;
  teacher_senior: number;
  teacher_advanced: number;
  admin_base: number;
  service_base: number;
  guard_base: number;
  cook_base: number;
  payment_day: number;
}

export interface AppearanceConfig {
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  theme_mode: 'light' | 'dark' | 'auto';
  language: 'fr' | 'ht' | 'en';
  date_format: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  currency: 'HTG' | 'USD';
}

export interface SystemConfig {
  auto_backup: boolean;
  backup_frequency: 'daily' | 'weekly' | 'monthly';
  backup_path: string;
  last_backup?: string;
}

export interface User {
  id?: number;
  username?: string;
  first_name: string;
  last_name: string;
  email: string;
  password_hash?: string;
  role: UserRole;
  phone?: string;
  photo_url?: string;
  is_active: boolean;
  permissions?: UserPermissions;
  last_login?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
}

export interface UserPermissions {
  view_students: boolean;
  manage_students: boolean;
  delete_students: boolean;
  manage_student_payments: boolean;
  manage_staff_payments: boolean;
  view_reports: boolean;
  manage_settings: boolean;
}

export interface NotificationConfig {
  // Notifications générales
  enable_notifications: boolean;
  enable_sound: boolean;
  enable_desktop: boolean;
  
  // Notifications de paiement
  payment_reminders: boolean;
  payment_reminder_days: number; // Jours avant échéance
  payment_overdue_alerts: boolean;
  
  // Notifications académiques
  absence_alerts: boolean;
  absence_threshold: number; // Nombre d'absences avant alerte
  grade_notifications: boolean;
  
  // Notifications d'anniversaire
  birthday_notifications: boolean;
  birthday_reminder_days: number; // Jours avant
  
  // Notifications système
  low_capacity_alerts: boolean;
  capacity_threshold: number; // Pourcentage (ex: 90%)
  new_registration_alerts: boolean;
  
  // Canaux de notification
  email_notifications: boolean;
  sms_notifications: boolean;
  whatsapp_notifications: boolean;
  
  // Destinataires
  notify_admin: boolean;
  notify_teachers: boolean;
  notify_parents: boolean;
}

export interface DocumentTemplate {
  id?: string;
  name: string;
  type: 'receipt' | 'invoice' | 'certificate' | 'report_card' | 'letter';
  content: string;
  variables: string[];
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ReceiptConfig {
  show_logo: boolean;
  show_school_info: boolean;
  show_qr_code: boolean;
  footer_text: string;
  header_text: string;
  include_signature: boolean;
  signature_name: string;
  signature_title: string;
  paper_size: 'A4' | 'Letter' | 'A5';
  font_family: string;
  font_size: number;
}

export interface Notification {
  id: string;
  type: 'payment' | 'academic' | 'birthday' | 'system' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  icon?: string;
  link?: string;
}

// Type pour l'API Electron
declare global {
  interface Window {
    electronAPI: {
      students: {
        getAll: () => Promise<Student[]>;
        getById: (id: number) => Promise<Student>;
        create: (student: Omit<Student, 'id' | 'created_at' | 'updated_at'>) => Promise<Student>;
        update: (id: number, student: Partial<Student>) => Promise<Student>;
        delete: (id: number) => Promise<{ success: boolean }>;
        search: (query: string) => Promise<Student[]>;
      };
      teachers: {
        getAll: () => Promise<Teacher[]>;
        getById: (id: number) => Promise<Teacher>;
        create: (teacher: Omit<Teacher, 'id' | 'created_at' | 'updated_at'>) => Promise<Teacher>;
        update: (id: number, teacher: Partial<Teacher>) => Promise<Teacher>;
        delete: (id: number) => Promise<{ success: boolean }>;
      };
      employees: {
        getAll: () => Promise<Employee[]>;
        getById: (id: number) => Promise<Employee>;
        create: (employee: Omit<Employee, 'id' | 'created_at' | 'updated_at'>) => Promise<Employee>;
        update: (id: number, employee: Partial<Employee>) => Promise<Employee>;
        delete: (id: number) => Promise<{ success: boolean }>;
      };
      payments: {
        getMonthlyPayments: (year: number, month: number, personType: 'teacher' | 'employee') => Promise<PaymentStatus[]>;
        markAsPaid: (payment: Omit<MonthlyPayment, 'id' | 'created_at' | 'updated_at'>) => Promise<MonthlyPayment>;
        getPaymentHistory: (personType: 'teacher' | 'employee', personId: number) => Promise<MonthlyPayment[]>;
        getMonthlyStats: (year: number, month: number) => Promise<PaymentStats>;
        updatePayment: (id: number, payment: Partial<MonthlyPayment>) => Promise<MonthlyPayment>;
      };
      stats: {
        getCounts: () => Promise<Stats>;
        getStudentsByClass: () => Promise<ClassDistribution[]>;
      };
    };
  }
}

export {};
