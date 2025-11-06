import { Student, Teacher, Employee, MonthlyPayment, PaymentStatus, PaymentStats, SchoolYearConfig, StudentPayment, StudentPaymentStatus, PaymentInfo, StudentPaymentStats, Setting, SchoolInfo, AcademicConfig, PaymentConfig, SalaryConfig, AppearanceConfig, SystemConfig, NotificationConfig } from '@/types';
import { getStudentLevel, calculateStudentStatus, DEFAULT_KINDERGARTEN_CONFIG, DEFAULT_FONDAMENTAL_CONFIG } from '@/utils/studentPayment.utils';

/**
 * Service de stockage local pour le mode navigateur (sans Electron)
 * Utilise localStorage pour simuler la base de données
 */
class LocalStorageService {
  private STORAGE_KEYS = {
    students: 'oisillons_students',
    teachers: 'oisillons_teachers',
    employees: 'oisillons_employees',
    payments: 'oisillons_payments',
    studentPayments: 'oisillons_student_payments',
    schoolYearConfigs: 'oisillons_school_year_configs',
    settings: 'oisillons_settings',
    academicLevels: 'oisillons_academic_levels',
    classes: 'oisillons_classes',
  };

  // Helper pour générer des IDs
  private generateId(items: any[]): number {
    if (items.length === 0) return 1;
    return Math.max(...items.map(item => item.id)) + 1;
  }

  // Helper pour obtenir la date actuelle
  private getCurrentTimestamp(): string {
    return new Date().toISOString();
  }

  // Students
  getAllStudents(): Student[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.students);
    return data ? JSON.parse(data) : [];
  }

  getStudentById(id: number): Student | null {
    const students = this.getAllStudents();
    return students.find(s => s.id === id) || null;
  }

  createStudent(student: Omit<Student, 'id' | 'created_at' | 'updated_at'>): Student {
    const students = this.getAllStudents();
    const newStudent: Student = {
      ...student,
      id: this.generateId(students),
      created_at: this.getCurrentTimestamp(),
      updated_at: this.getCurrentTimestamp(),
    };
    students.push(newStudent);
    localStorage.setItem(this.STORAGE_KEYS.students, JSON.stringify(students));
    return newStudent;
  }

  updateStudent(id: number, updates: Partial<Student>): Student | null {
    const students = this.getAllStudents();
    const index = students.findIndex(s => s.id === id);
    if (index === -1) return null;

    students[index] = {
      ...students[index],
      ...updates,
      id, // Preserve ID
      updated_at: this.getCurrentTimestamp(),
    };
    localStorage.setItem(this.STORAGE_KEYS.students, JSON.stringify(students));
    return students[index];
  }

  deleteStudent(id: number): boolean {
    const students = this.getAllStudents();
    const filtered = students.filter(s => s.id !== id);
    if (filtered.length === students.length) return false;
    localStorage.setItem(this.STORAGE_KEYS.students, JSON.stringify(filtered));
    return true;
  }

  searchStudents(query: string): Student[] {
    const students = this.getAllStudents();
    const lowerQuery = query.toLowerCase();
    return students.filter(s =>
      s.first_name.toLowerCase().includes(lowerQuery) ||
      s.last_name.toLowerCase().includes(lowerQuery) ||
      s.nisu_code.toLowerCase().includes(lowerQuery) ||
      s.class.toLowerCase().includes(lowerQuery)
    );
  }

  // Teachers
  getAllTeachers(): Teacher[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.teachers);
    return data ? JSON.parse(data) : [];
  }

  getTeacherById(id: number): Teacher | null {
    const teachers = this.getAllTeachers();
    return teachers.find(t => t.id === id) || null;
  }

  createTeacher(teacher: Omit<Teacher, 'id' | 'created_at' | 'updated_at'>): Teacher {
    const teachers = this.getAllTeachers();
    const newTeacher: Teacher = {
      ...teacher,
      id: this.generateId(teachers),
      created_at: this.getCurrentTimestamp(),
      updated_at: this.getCurrentTimestamp(),
    };
    teachers.push(newTeacher);
    localStorage.setItem(this.STORAGE_KEYS.teachers, JSON.stringify(teachers));
    return newTeacher;
  }

  updateTeacher(id: number, updates: Partial<Teacher>): Teacher | null {
    const teachers = this.getAllTeachers();
    const index = teachers.findIndex(t => t.id === id);
    if (index === -1) return null;

    teachers[index] = {
      ...teachers[index],
      ...updates,
      id,
      updated_at: this.getCurrentTimestamp(),
    };
    localStorage.setItem(this.STORAGE_KEYS.teachers, JSON.stringify(teachers));
    return teachers[index];
  }

  deleteTeacher(id: number): boolean {
    const teachers = this.getAllTeachers();
    const filtered = teachers.filter(t => t.id !== id);
    if (filtered.length === teachers.length) return false;
    localStorage.setItem(this.STORAGE_KEYS.teachers, JSON.stringify(filtered));
    return true;
  }

  // Employees
  getAllEmployees(): Employee[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.employees);
    return data ? JSON.parse(data) : [];
  }

  getEmployeeById(id: number): Employee | null {
    const employees = this.getAllEmployees();
    return employees.find(e => e.id === id) || null;
  }

  createEmployee(employee: Omit<Employee, 'id' | 'created_at' | 'updated_at'>): Employee {
    const employees = this.getAllEmployees();
    const newEmployee: Employee = {
      ...employee,
      id: this.generateId(employees),
      created_at: this.getCurrentTimestamp(),
      updated_at: this.getCurrentTimestamp(),
    };
    employees.push(newEmployee);
    localStorage.setItem(this.STORAGE_KEYS.employees, JSON.stringify(employees));
    return newEmployee;
  }

  updateEmployee(id: number, updates: Partial<Employee>): Employee | null {
    const employees = this.getAllEmployees();
    const index = employees.findIndex(e => e.id === id);
    if (index === -1) return null;

    employees[index] = {
      ...employees[index],
      ...updates,
      id,
      updated_at: this.getCurrentTimestamp(),
    };
    localStorage.setItem(this.STORAGE_KEYS.employees, JSON.stringify(employees));
    return employees[index];
  }

  deleteEmployee(id: number): boolean {
    const employees = this.getAllEmployees();
    const filtered = employees.filter(e => e.id !== id);
    if (filtered.length === employees.length) return false;
    localStorage.setItem(this.STORAGE_KEYS.employees, JSON.stringify(filtered));
    return true;
  }

  // Monthly Payments
  getAllMonthlyPayments(): MonthlyPayment[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.payments);
    return data ? JSON.parse(data) : [];
  }

  getMonthlyPayments(year: number, month: number, personType: 'teacher' | 'employee'): PaymentStatus[] {
    const payments = this.getAllMonthlyPayments();
    const people = personType === 'teacher' ? this.getAllTeachers() : this.getAllEmployees();
    
    return people
      .filter(p => p.status === 'actif')
      .map(person => {
        const payment = payments.find(
          p => p.person_type === personType && 
               p.person_id === person.id && 
               p.year === year && 
               p.month === month
        );
        
        return {
          person,
          isPaid: payment?.is_paid || false,
          payment: payment,
        };
      });
  }

  markAsPaid(payment: Omit<MonthlyPayment, 'id' | 'created_at' | 'updated_at'>): MonthlyPayment {
    const payments = this.getAllMonthlyPayments();
    
    // Vérifier si un paiement existe déjà pour cette personne/période
    const existingIndex = payments.findIndex(
      p => p.person_type === payment.person_type &&
           p.person_id === payment.person_id &&
           p.year === payment.year &&
           p.month === payment.month
    );

    if (existingIndex >= 0) {
      // Mettre à jour le paiement existant
      payments[existingIndex] = {
        ...payments[existingIndex],
        ...payment,
        updated_at: this.getCurrentTimestamp(),
      };
      localStorage.setItem(this.STORAGE_KEYS.payments, JSON.stringify(payments));
      return payments[existingIndex];
    } else {
      // Créer un nouveau paiement
      const newPayment: MonthlyPayment = {
        ...payment,
        id: this.generateId(payments),
        created_at: this.getCurrentTimestamp(),
        updated_at: this.getCurrentTimestamp(),
      };
      payments.push(newPayment);
      localStorage.setItem(this.STORAGE_KEYS.payments, JSON.stringify(payments));
      return newPayment;
    }
  }

  getPaymentHistory(personType: 'teacher' | 'employee', personId: number): MonthlyPayment[] {
    const payments = this.getAllMonthlyPayments();
    return payments
      .filter(p => p.person_type === personType && p.person_id === personId && p.is_paid)
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });
  }

  getMonthlyStats(year: number, month: number): PaymentStats {
    const teacherStatuses = this.getMonthlyPayments(year, month, 'teacher');
    const employeeStatuses = this.getMonthlyPayments(year, month, 'employee');
    const allStatuses = [...teacherStatuses, ...employeeStatuses];

    const totalToPay = allStatuses.reduce((sum, status) => sum + status.person.salary, 0);
    const totalPaid = allStatuses
      .filter(s => s.isPaid)
      .reduce((sum, status) => sum + (status.payment?.amount || 0), 0);
    const paidCount = allStatuses.filter(s => s.isPaid).length;
    const totalCount = allStatuses.length;

    return {
      totalToPay,
      totalPaid,
      remaining: totalToPay - totalPaid,
      paidCount,
      totalCount,
      percentage: totalCount > 0 ? (paidCount / totalCount) * 100 : 0,
    };
  }

  updatePayment(id: number, updates: Partial<MonthlyPayment>): MonthlyPayment | null {
    const payments = this.getAllMonthlyPayments();
    const index = payments.findIndex(p => p.id === id);
    if (index === -1) return null;

    payments[index] = {
      ...payments[index],
      ...updates,
      updated_at: this.getCurrentTimestamp(),
    };
    localStorage.setItem(this.STORAGE_KEYS.payments, JSON.stringify(payments));
    return payments[index];
  }

  // Stats
  getStats() {
    return {
      students: this.getAllStudents().filter(s => s.status === 'actif').length,
      teachers: this.getAllTeachers().filter(t => t.status === 'actif').length,
      employees: this.getAllEmployees().filter(e => e.status === 'actif').length,
      totalStudents: this.getAllStudents().length,
      totalTeachers: this.getAllTeachers().length,
      totalEmployees: this.getAllEmployees().length,
      activeStudents: this.getAllStudents().filter(s => s.status === 'actif').length,
    };
  }

  getClassDistribution() {
    const students = this.getAllStudents();
    const distribution: Record<string, number> = {};
    
    students.forEach(student => {
      distribution[student.class] = (distribution[student.class] || 0) + 1;
    });

    return Object.entries(distribution).map(([className, count]) => ({
      class: className,
      count,
    }));
  }

  // Student Payments & School Year Config
  
  // School Year Configs
  getAllSchoolYearConfigs(): SchoolYearConfig[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.schoolYearConfigs);
    return data ? JSON.parse(data) : [];
  }

  getSchoolYearConfig(schoolYear: string, level: 'kindergarten' | 'fondamental'): SchoolYearConfig | null {
    const configs = this.getAllSchoolYearConfigs();
    return configs.find(c => c.school_year === schoolYear && c.level === level) || null;
  }

  createSchoolYearConfig(config: Omit<SchoolYearConfig, 'id' | 'created_at'>): SchoolYearConfig {
    const configs = this.getAllSchoolYearConfigs();
    const newConfig: SchoolYearConfig = {
      ...config,
      id: this.generateId(configs),
      created_at: this.getCurrentTimestamp(),
    };
    configs.push(newConfig);
    localStorage.setItem(this.STORAGE_KEYS.schoolYearConfigs, JSON.stringify(configs));
    return newConfig;
  }

  initializeSchoolYearConfig(schoolYear: string): void {
    // Créer les configs par défaut si elles n'existent pas
    if (!this.getSchoolYearConfig(schoolYear, 'kindergarten')) {
      this.createSchoolYearConfig({
        ...DEFAULT_KINDERGARTEN_CONFIG,
        school_year: schoolYear,
      });
    }
    if (!this.getSchoolYearConfig(schoolYear, 'fondamental')) {
      this.createSchoolYearConfig({
        ...DEFAULT_FONDAMENTAL_CONFIG,
        school_year: schoolYear,
      });
    }
  }

  // Student Payments
  getAllStudentPayments(): StudentPayment[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.studentPayments);
    return data ? JSON.parse(data) : [];
  }

  getStudentPayments(studentId: number, schoolYear: string): StudentPayment[] {
    const payments = this.getAllStudentPayments();
    return payments.filter(p => p.student_id === studentId && p.school_year === schoolYear);
  }

  recordStudentPayment(payment: Omit<StudentPayment, 'id' | 'created_at' | 'updated_at'>): StudentPayment {
    const payments = this.getAllStudentPayments();
    
    // Vérifier si un paiement existe déjà pour ce versement
    const existingIndex = payments.findIndex(
      p => p.student_id === payment.student_id &&
           p.school_year === payment.school_year &&
           p.payment_number === payment.payment_number
    );

    if (existingIndex >= 0) {
      // Mettre à jour le paiement existant
      payments[existingIndex] = {
        ...payments[existingIndex],
        ...payment,
        updated_at: this.getCurrentTimestamp(),
      };
      localStorage.setItem(this.STORAGE_KEYS.studentPayments, JSON.stringify(payments));
      return payments[existingIndex];
    } else {
      // Créer un nouveau paiement
      const newPayment: StudentPayment = {
        ...payment,
        id: this.generateId(payments),
        created_at: this.getCurrentTimestamp(),
        updated_at: this.getCurrentTimestamp(),
      };
      payments.push(newPayment);
      localStorage.setItem(this.STORAGE_KEYS.studentPayments, JSON.stringify(payments));
      return newPayment;
    }
  }

  getStudentPaymentStatus(studentId: number, schoolYear: string): StudentPaymentStatus | null {
    const student = this.getStudentById(studentId);
    if (!student) return null;

    const level = getStudentLevel(student.class);
    const config = this.getSchoolYearConfig(schoolYear, level);
    
    if (!config) {
      // Initialiser la config si elle n'existe pas
      this.initializeSchoolYearConfig(schoolYear);
      return this.getStudentPaymentStatus(studentId, schoolYear);
    }

    const payments = this.getStudentPayments(studentId, schoolYear);

    // Construire les infos de paiement
    const paymentInfos: PaymentInfo[] = [];
    for (let i = 1; i <= config.number_of_payments; i++) {
      const paymentNumber = i as 1 | 2 | 3;
      const payment = payments.find(p => p.payment_number === paymentNumber);
      
      const expectedAmount = config[`payment_${paymentNumber}_amount` as keyof SchoolYearConfig] as number;
      const period = config[`payment_${paymentNumber}_period` as keyof SchoolYearConfig] as string;

      paymentInfos.push({
        number: paymentNumber,
        period,
        expectedAmount,
        isPaid: !!payment,
        paymentDate: payment?.payment_date,
        amountPaid: payment?.amount,
        method: payment?.payment_method,
        receiptNumber: payment?.receipt_number,
        isPartial: payment?.is_partial,
        notes: payment?.notes,
      });
    }

    const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const paidPaymentsCount = paymentInfos.filter(p => p.isPaid).length;
    const progress = config.total_amount > 0 ? (paidAmount / config.total_amount) * 100 : 0;
    const status = calculateStudentStatus(paidAmount, config.total_amount, config.number_of_payments, paidPaymentsCount);

    return {
      student,
      schoolYear,
      level,
      totalAmount: config.total_amount,
      paidAmount,
      paymentPlan: {
        numberOfPayments: config.number_of_payments,
        payments: paymentInfos,
      },
      progress,
      status,
    };
  }

  getAllStudentPaymentStatuses(schoolYear: string): StudentPaymentStatus[] {
    const students = this.getAllStudents().filter(s => s.status === 'actif');
    return students
      .map(s => this.getStudentPaymentStatus(s.id!, schoolYear))
      .filter((status): status is StudentPaymentStatus => status !== null);
  }

  getStudentPaymentStats(schoolYear: string): StudentPaymentStats {
    const statuses = this.getAllStudentPaymentStatuses(schoolYear);
    
    const kindergartenCount = statuses.filter(s => s.level === 'kindergarten').length;
    const fondamentalCount = statuses.filter(s => s.level === 'fondamental').length;
    
    const totalExpected = statuses.reduce((sum, s) => sum + s.totalAmount, 0);
    const totalCollected = statuses.reduce((sum, s) => sum + s.paidAmount, 0);
    
    const upToDateCount = statuses.filter(s => s.status === 'up-to-date').length;
    const partialCount = statuses.filter(s => s.status === 'partial').length;
    const lateCount = statuses.filter(s => s.status === 'late').length;
    const noneCount = statuses.filter(s => s.status === 'none').length;

    return {
      totalStudents: statuses.length,
      kindergartenCount,
      fondamentalCount,
      totalExpected,
      totalCollected,
      collectionRate: totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0,
      upToDateCount,
      partialCount,
      lateCount,
      noneCount,
    };
  }

  deleteStudentPayment(id: number): boolean {
    const payments = this.getAllStudentPayments();
    const filtered = payments.filter(p => p.id !== id);
    if (filtered.length === payments.length) return false;
    localStorage.setItem(this.STORAGE_KEYS.studentPayments, JSON.stringify(filtered));
    return true;
  }

  // Settings Management
  
  getAllSettings(): Setting[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.settings);
    return data ? JSON.parse(data) : [];
  }

  getSetting(category: Setting['category'], key: string): Setting | null {
    const settings = this.getAllSettings();
    return settings.find(s => s.category === category && s.key === key) || null;
  }

  getSettingValue(category: Setting['category'], key: string, defaultValue: any = null): any {
    const setting = this.getSetting(category, key);
    if (!setting) return defaultValue;

    switch (setting.data_type) {
      case 'number':
        return parseFloat(setting.value);
      case 'boolean':
        return setting.value === '1' || setting.value === 'true';
      case 'json':
        return JSON.parse(setting.value);
      default:
        return setting.value;
    }
  }

  setSetting(category: Setting['category'], key: string, value: any, dataType: Setting['data_type'] = 'string'): void {
    const settings = this.getAllSettings();
    const existingIndex = settings.findIndex(s => s.category === category && s.key === key);

    let stringValue: string;
    switch (dataType) {
      case 'boolean':
        stringValue = value ? '1' : '0';
        break;
      case 'json':
        stringValue = JSON.stringify(value);
        break;
      default:
        stringValue = String(value);
    }

    const setting: Setting = {
      category,
      key,
      value: stringValue,
      data_type: dataType,
      updated_at: this.getCurrentTimestamp(),
    };

    if (existingIndex >= 0) {
      settings[existingIndex] = { ...settings[existingIndex], ...setting };
    } else {
      setting.id = this.generateId(settings);
      settings.push(setting);
    }

    localStorage.setItem(this.STORAGE_KEYS.settings, JSON.stringify(settings));
  }

  getSchoolInfo(): SchoolInfo {
    return {
      name: this.getSettingValue('school', 'name', 'Oisillons Bleu'),
      logo_path: this.getSettingValue('school', 'logo_path'),
      slogan: this.getSettingValue('school', 'slogan'),
      type: this.getSettingValue('school', 'type', 'Maternelle et Primaire'),
      founding_year: this.getSettingValue('school', 'founding_year', 2010),
      address: this.getSettingValue('school', 'address', 'Port-au-Prince'),
      city: this.getSettingValue('school', 'city', 'Port-au-Prince'),
      department: this.getSettingValue('school', 'department', 'Ouest'),
      phone: this.getSettingValue('school', 'phone', '+509 XXXX XXXX'),
      phone_secondary: this.getSettingValue('school', 'phone_secondary'),
      email: this.getSettingValue('school', 'email', 'contact@oisillonsbleu.ht'),
      website: this.getSettingValue('school', 'website'),
      director_name: this.getSettingValue('school', 'director_name', ''),
      director_phone: this.getSettingValue('school', 'director_phone', ''),
      director_email: this.getSettingValue('school', 'director_email', ''),
      facebook: this.getSettingValue('school', 'facebook'),
      instagram: this.getSettingValue('school', 'instagram'),
      whatsapp: this.getSettingValue('school', 'whatsapp'),
    };
  }

  saveSchoolInfo(info: SchoolInfo): void {
    Object.entries(info).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        const dataType = typeof value === 'number' ? 'number' : 'string';
        this.setSetting('school', key, value, dataType);
      } else if (value === undefined || value === null || value === '') {
        // Supprimer le paramètre si la valeur est vide
        const settings = this.getAllSettings();
        const filtered = settings.filter(s => !(s.category === 'school' && s.key === key));
        localStorage.setItem(this.STORAGE_KEYS.settings, JSON.stringify(filtered));
      }
    });
  }

  getAcademicConfig(): AcademicConfig {
    return {
      current_year: this.getSettingValue('academic', 'current_year', '2024-2025'),
      year_start_date: this.getSettingValue('academic', 'year_start_date', '2024-09-01'),
      year_end_date: this.getSettingValue('academic', 'year_end_date', '2025-06-30'),
      kindergarten_enabled: this.getSettingValue('academic', 'kindergarten_enabled', true),
      fondamental_enabled: this.getSettingValue('academic', 'fondamental_enabled', true),
      secondaire_enabled: this.getSettingValue('academic', 'secondaire_enabled', false),
      kindergarten_nomenclature: this.getSettingValue('academic', 'kindergarten_nomenclature', 'standard'),
      fondamental_nomenclature: this.getSettingValue('academic', 'fondamental_nomenclature', 'standard'),
      secondaire_nomenclature: this.getSettingValue('academic', 'secondaire_nomenclature', 'standard'),
      kindergarten_levels: this.getSettingValue('academic', 'kindergarten_levels', [
        { level_number: 1, sections: ['A', 'B'], capacity: 20 },
        { level_number: 2, sections: ['A', 'B'], capacity: 20 },
        { level_number: 3, sections: ['A', 'B'], capacity: 20 },
      ]),
      fondamental_levels: this.getSettingValue('academic', 'fondamental_levels', [
        { level_number: 1, sections: ['A', 'B'], capacity: 25 },
        { level_number: 2, sections: ['A', 'B'], capacity: 25 },
        { level_number: 3, sections: ['A', 'B'], capacity: 25 },
        { level_number: 4, sections: ['A', 'B'], capacity: 25 },
        { level_number: 5, sections: ['A', 'B'], capacity: 25 },
        { level_number: 6, sections: ['A', 'B'], capacity: 25 },
      ]),
      secondaire_levels: this.getSettingValue('academic', 'secondaire_levels', [
        { level_number: 7, sections: ['A'], capacity: 30 },
        { level_number: 8, sections: ['A'], capacity: 30 },
        { level_number: 9, sections: ['A'], capacity: 30 },
      ]),
    };
  }

  saveAcademicConfig(config: AcademicConfig): void {
    this.setSetting('academic', 'current_year', config.current_year);
    this.setSetting('academic', 'year_start_date', config.year_start_date);
    this.setSetting('academic', 'year_end_date', config.year_end_date);
    this.setSetting('academic', 'kindergarten_enabled', config.kindergarten_enabled, 'boolean');
    this.setSetting('academic', 'fondamental_enabled', config.fondamental_enabled, 'boolean');
    this.setSetting('academic', 'secondaire_enabled', config.secondaire_enabled, 'boolean');
    this.setSetting('academic', 'kindergarten_nomenclature', config.kindergarten_nomenclature);
    this.setSetting('academic', 'fondamental_nomenclature', config.fondamental_nomenclature);
    this.setSetting('academic', 'secondaire_nomenclature', config.secondaire_nomenclature);
    if (config.kindergarten_levels) {
      this.setSetting('academic', 'kindergarten_levels', config.kindergarten_levels, 'json');
    }
    if (config.fondamental_levels) {
      this.setSetting('academic', 'fondamental_levels', config.fondamental_levels, 'json');
    }
    if (config.secondaire_levels) {
      this.setSetting('academic', 'secondaire_levels', config.secondaire_levels, 'json');
    }
  }

  getPaymentConfig(): PaymentConfig {
    return {
      kindergarten_total: this.getSettingValue('payment', 'kindergarten_total', 30000),
      kindergarten_installments: this.getSettingValue('payment', 'kindergarten_installments', 3),
      kindergarten_amounts: this.getSettingValue('payment', 'kindergarten_amounts', [10000, 10000, 10000]),
      kindergarten_periods: this.getSettingValue('payment', 'kindergarten_periods', ['Septembre - Novembre', 'Décembre - Février', 'Mars - Juin']),
      fondamental_total: this.getSettingValue('payment', 'fondamental_total', 40000),
      fondamental_installments: this.getSettingValue('payment', 'fondamental_installments', 2),
      fondamental_amounts: this.getSettingValue('payment', 'fondamental_amounts', [20000, 20000]),
      fondamental_periods: this.getSettingValue('payment', 'fondamental_periods', ['Septembre - Décembre', 'Janvier - Juin']),
      inscription_fee: this.getSettingValue('payment', 'inscription_fee', 5000),
      reinscription_fee: this.getSettingValue('payment', 'reinscription_fee', 3000),
      material_fee: this.getSettingValue('payment', 'material_fee', 2000),
      uniform_fee: this.getSettingValue('payment', 'uniform_fee', 1500),
    };
  }

  savePaymentConfig(config: PaymentConfig): void {
    this.setSetting('payment', 'kindergarten_total', config.kindergarten_total, 'number');
    this.setSetting('payment', 'kindergarten_installments', config.kindergarten_installments, 'number');
    this.setSetting('payment', 'kindergarten_amounts', config.kindergarten_amounts, 'json');
    this.setSetting('payment', 'kindergarten_periods', config.kindergarten_periods, 'json');
    this.setSetting('payment', 'fondamental_total', config.fondamental_total, 'number');
    this.setSetting('payment', 'fondamental_installments', config.fondamental_installments, 'number');
    this.setSetting('payment', 'fondamental_amounts', config.fondamental_amounts, 'json');
    this.setSetting('payment', 'fondamental_periods', config.fondamental_periods, 'json');
    this.setSetting('payment', 'inscription_fee', config.inscription_fee, 'number');
    this.setSetting('payment', 'reinscription_fee', config.reinscription_fee, 'number');
    this.setSetting('payment', 'material_fee', config.material_fee, 'number');
    this.setSetting('payment', 'uniform_fee', config.uniform_fee, 'number');
  }

  getSalaryConfig(): SalaryConfig {
    return {
      teacher_base: this.getSettingValue('salary', 'teacher_base', 25000),
      teacher_senior: this.getSettingValue('salary', 'teacher_senior', 30000),
      teacher_advanced: this.getSettingValue('salary', 'teacher_advanced', 35000),
      admin_base: this.getSettingValue('salary', 'admin_base', 20000),
      service_base: this.getSettingValue('salary', 'service_base', 15000),
      guard_base: this.getSettingValue('salary', 'guard_base', 15000),
      cook_base: this.getSettingValue('salary', 'cook_base', 18000),
      payment_day: this.getSettingValue('salary', 'payment_day', 15),
    };
  }

  saveSalaryConfig(config: SalaryConfig): void {
    Object.entries(config).forEach(([key, value]) => {
      this.setSetting('salary', key, value, 'number');
    });
  }

  getAppearanceConfig(): AppearanceConfig {
    return {
      primary_color: this.getSettingValue('appearance', 'primary_color', '#1DA1F2'),
      secondary_color: this.getSettingValue('appearance', 'secondary_color', '#0A4275'),
      accent_color: this.getSettingValue('appearance', 'accent_color', '#FFB84D'),
      theme_mode: this.getSettingValue('appearance', 'theme_mode', 'light'),
      language: this.getSettingValue('appearance', 'language', 'fr'),
      date_format: this.getSettingValue('appearance', 'date_format', 'DD/MM/YYYY'),
      currency: this.getSettingValue('appearance', 'currency', 'HTG'),
    };
  }

  saveAppearanceConfig(config: AppearanceConfig): void {
    Object.entries(config).forEach(([key, value]) => {
      this.setSetting('appearance', key, value);
    });
  }

  getSystemConfig(): SystemConfig {
    return {
      auto_backup: this.getSettingValue('system', 'auto_backup', false),
      backup_frequency: this.getSettingValue('system', 'backup_frequency', 'daily'),
      backup_path: this.getSettingValue('system', 'backup_path', ''),
      last_backup: this.getSettingValue('system', 'last_backup'),
    };
  }

  saveSystemConfig(config: SystemConfig): void {
    this.setSetting('system', 'auto_backup', config.auto_backup, 'boolean');
    this.setSetting('system', 'backup_frequency', config.backup_frequency);
    this.setSetting('system', 'backup_path', config.backup_path);
    if (config.last_backup) {
      this.setSetting('system', 'last_backup', config.last_backup);
    }
  }

  getNotificationConfig(): NotificationConfig {
    return {
      enable_notifications: this.getSettingValue('notification', 'enable_notifications', true),
      enable_sound: this.getSettingValue('notification', 'enable_sound', true),
      enable_desktop: this.getSettingValue('notification', 'enable_desktop', true),
      payment_reminders: this.getSettingValue('notification', 'payment_reminders', true),
      payment_reminder_days: this.getSettingValue('notification', 'payment_reminder_days', 7),
      payment_overdue_alerts: this.getSettingValue('notification', 'payment_overdue_alerts', true),
      absence_alerts: this.getSettingValue('notification', 'absence_alerts', true),
      absence_threshold: this.getSettingValue('notification', 'absence_threshold', 3),
      grade_notifications: this.getSettingValue('notification', 'grade_notifications', false),
      birthday_notifications: this.getSettingValue('notification', 'birthday_notifications', true),
      birthday_reminder_days: this.getSettingValue('notification', 'birthday_reminder_days', 1),
      low_capacity_alerts: this.getSettingValue('notification', 'low_capacity_alerts', true),
      capacity_threshold: this.getSettingValue('notification', 'capacity_threshold', 90),
      new_registration_alerts: this.getSettingValue('notification', 'new_registration_alerts', true),
      email_notifications: this.getSettingValue('notification', 'email_notifications', false),
      sms_notifications: this.getSettingValue('notification', 'sms_notifications', false),
      whatsapp_notifications: this.getSettingValue('notification', 'whatsapp_notifications', false),
      notify_admin: this.getSettingValue('notification', 'notify_admin', true),
      notify_teachers: this.getSettingValue('notification', 'notify_teachers', false),
      notify_parents: this.getSettingValue('notification', 'notify_parents', true),
    };
  }

  saveNotificationConfig(config: NotificationConfig): void {
    this.setSetting('notification', 'enable_notifications', config.enable_notifications, 'boolean');
    this.setSetting('notification', 'enable_sound', config.enable_sound, 'boolean');
    this.setSetting('notification', 'enable_desktop', config.enable_desktop, 'boolean');
    this.setSetting('notification', 'payment_reminders', config.payment_reminders, 'boolean');
    this.setSetting('notification', 'payment_reminder_days', config.payment_reminder_days, 'number');
    this.setSetting('notification', 'payment_overdue_alerts', config.payment_overdue_alerts, 'boolean');
    this.setSetting('notification', 'absence_alerts', config.absence_alerts, 'boolean');
    this.setSetting('notification', 'absence_threshold', config.absence_threshold, 'number');
    this.setSetting('notification', 'grade_notifications', config.grade_notifications, 'boolean');
    this.setSetting('notification', 'birthday_notifications', config.birthday_notifications, 'boolean');
    this.setSetting('notification', 'birthday_reminder_days', config.birthday_reminder_days, 'number');
    this.setSetting('notification', 'low_capacity_alerts', config.low_capacity_alerts, 'boolean');
    this.setSetting('notification', 'capacity_threshold', config.capacity_threshold, 'number');
    this.setSetting('notification', 'new_registration_alerts', config.new_registration_alerts, 'boolean');
    this.setSetting('notification', 'email_notifications', config.email_notifications, 'boolean');
    this.setSetting('notification', 'sms_notifications', config.sms_notifications, 'boolean');
    this.setSetting('notification', 'whatsapp_notifications', config.whatsapp_notifications, 'boolean');
    this.setSetting('notification', 'notify_admin', config.notify_admin, 'boolean');
    this.setSetting('notification', 'notify_teachers', config.notify_teachers, 'boolean');
    this.setSetting('notification', 'notify_parents', config.notify_parents, 'boolean');
  }

  // Clear all data (for testing)
  clearAll() {
    Object.values(this.STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }
}

export const localStorageService = new LocalStorageService();
