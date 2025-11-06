import { Student, Teacher, Employee } from '@/types';
import { db } from './database.service';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  duplicateId?: number;
  message?: string;
}

class ValidationService {
  /**
   * Valider une date de naissance
   */
  validateDateOfBirth(dateString: string): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Vérifier le format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateString)) {
      errors.push('Format de date invalide. Utilisez YYYY-MM-DD');
      return { valid: false, errors, warnings };
    }

    // Vérifier que c'est une date valide
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      errors.push('Date invalide');
      return { valid: false, errors, warnings };
    }

    // Vérifier que la date n'est pas dans le futur
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date > today) {
      errors.push('La date de naissance ne peut pas être dans le futur');
      return { valid: false, errors, warnings };
    }

    // Vérifier que la date n'est pas trop ancienne (> 150 ans)
    const minDate = new Date();
    minDate.setFullYear(minDate.getFullYear() - 150);
    if (date < minDate) {
      errors.push('La date de naissance est trop ancienne');
      return { valid: false, errors, warnings };
    }

    // Vérifier l'âge pour un étudiant (entre 2 et 25 ans généralement)
    const age = this.calculateAge(dateString);
    if (age < 2) {
      warnings.push('L\'étudiant est très jeune (moins de 2 ans)');
    } else if (age > 25) {
      warnings.push('L\'étudiant est relativement âgé (plus de 25 ans)');
    }

    return { valid: true, errors, warnings };
  }

  /**
   * Calculer l'âge à partir d'une date de naissance
   */
  calculateAge(dateOfBirth: string): number {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  /**
   * Vérifier si un ID existe avant navigation
   */
  async validateIdExists(id: number | undefined, type: 'student' | 'teacher' | 'employee'): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!id) {
      errors.push('ID manquant');
      return { valid: false, errors, warnings };
    }

    if (typeof id !== 'number' || id <= 0) {
      errors.push('ID invalide');
      return { valid: false, errors, warnings };
    }

    try {
      let exists = false;
      
      switch (type) {
        case 'student': {
          const student = await db.getStudentById(id);
          exists = student !== null;
          break;
        }
        case 'teacher': {
          const teacher = await db.getTeacherById(id);
          exists = teacher !== null;
          break;
        }
        case 'employee': {
          const employee = await db.getEmployeeById(id);
          exists = employee !== null;
          break;
        }
      }

      if (!exists) {
        errors.push(`${this.getEntityLabel(type)} avec l'ID ${id} n'existe pas`);
        return { valid: false, errors, warnings };
      }

      return { valid: true, errors, warnings };
    } catch (error) {
      errors.push(`Erreur lors de la vérification de l'ID: ${(error as Error).message}`);
      return { valid: false, errors, warnings };
    }
  }

  /**
   * Vérifier les doublons pour un étudiant
   */
  async checkStudentDuplicate(
    student: Partial<Student>,
    excludeId?: number
  ): Promise<DuplicateCheckResult> {
    try {
      const students = await db.getAllStudents();
      
      const duplicate = students.find(s => {
        // Exclure l'étudiant en cours de modification
        if (excludeId && s.id === excludeId) {
          return false;
        }

        // Vérifier nom + prénom + date de naissance
        const sameNameAndBirth = 
          s.first_name.toLowerCase() === student.first_name?.toLowerCase() &&
          s.last_name.toLowerCase() === student.last_name?.toLowerCase() &&
          s.date_of_birth === student.date_of_birth;

        return sameNameAndBirth;
      });

      if (duplicate) {
        return {
          isDuplicate: true,
          duplicateId: duplicate.id,
          message: `Un étudiant avec le même nom et la même date de naissance existe déjà (ID: ${duplicate.id})`,
        };
      }

      return { isDuplicate: false };
    } catch (error) {
      console.error('Erreur lors de la vérification des doublons:', error);
      return { isDuplicate: false };
    }
  }

  /**
   * Vérifier les doublons pour un enseignant
   */
  async checkTeacherDuplicate(
    teacher: Partial<Teacher>,
    excludeId?: number
  ): Promise<DuplicateCheckResult> {
    try {
      const teachers = await db.getAllTeachers();
      
      const duplicate = teachers.find(t => {
        // Exclure l'enseignant en cours de modification
        if (excludeId && t.id === excludeId) {
          return false;
        }

        // Vérifier nom + prénom
        const sameName = 
          t.first_name.toLowerCase() === teacher.first_name?.toLowerCase() &&
          t.last_name.toLowerCase() === teacher.last_name?.toLowerCase();

        // Vérifier aussi l'email si fourni
        const sameEmail = teacher.email && t.email?.toLowerCase() === teacher.email.toLowerCase();

        return sameName || sameEmail;
      });

      if (duplicate) {
        return {
          isDuplicate: true,
          duplicateId: duplicate.id,
          message: `Un enseignant avec le même nom ou email existe déjà (ID: ${duplicate.id})`,
        };
      }

      return { isDuplicate: false };
    } catch (error) {
      console.error('Erreur lors de la vérification des doublons:', error);
      return { isDuplicate: false };
    }
  }

  /**
   * Vérifier les doublons pour un employé
   */
  async checkEmployeeDuplicate(
    employee: Partial<Employee>,
    excludeId?: number
  ): Promise<DuplicateCheckResult> {
    try {
      const employees = await db.getAllEmployees();
      
      const duplicate = employees.find(e => {
        // Exclure l'employé en cours de modification
        if (excludeId && e.id === excludeId) {
          return false;
        }

        // Vérifier nom + prénom
        const sameName = 
          e.first_name.toLowerCase() === employee.first_name?.toLowerCase() &&
          e.last_name.toLowerCase() === employee.last_name?.toLowerCase();

        // Pour les employés, on vérifie uniquement le nom
        return sameName;
      });

      if (duplicate) {
        return {
          isDuplicate: true,
          duplicateId: duplicate.id,
          message: `Un employé avec le même nom ou email existe déjà (ID: ${duplicate.id})`,
        };
      }

      return { isDuplicate: false };
    } catch (error) {
      console.error('Erreur lors de la vérification des doublons:', error);
      return { isDuplicate: false };
    }
  }

  /**
   * Valider un email
   */
  validateEmail(email: string): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!email || email.trim() === '') {
      return { valid: true, errors, warnings }; // Email optionnel
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push('Format d\'email invalide');
      return { valid: false, errors, warnings };
    }

    // Vérifier les domaines suspects
    const suspiciousDomains = ['test.com', 'example.com', 'temp.com'];
    const domain = email.split('@')[1]?.toLowerCase();
    if (suspiciousDomains.includes(domain)) {
      warnings.push('Le domaine de l\'email semble être un domaine de test');
    }

    return { valid: true, errors, warnings };
  }

  /**
   * Valider un numéro de téléphone
   */
  validatePhone(phone: string): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!phone || phone.trim() === '') {
      return { valid: true, errors, warnings }; // Téléphone optionnel
    }

    // Nettoyer le numéro
    const cleaned = phone.replace(/[\s\-\(\)\.]/g, '');

    // Vérifier le format (8 à 15 chiffres, peut commencer par +)
    const phoneRegex = /^\+?\d{8,15}$/;
    if (!phoneRegex.test(cleaned)) {
      errors.push('Format de téléphone invalide (8-15 chiffres)');
      return { valid: false, errors, warnings };
    }

    // Vérifier les numéros RDC (+243)
    if (cleaned.startsWith('+243') || cleaned.startsWith('243')) {
      const withoutPrefix = cleaned.replace(/^\+?243/, '');
      if (withoutPrefix.length !== 9) {
        warnings.push('Un numéro RDC devrait avoir 9 chiffres après +243');
      }
    }

    return { valid: true, errors, warnings };
  }

  /**
   * Valider une date d'inscription/embauche
   */
  validateEnrollmentDate(dateString: string): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Vérifier le format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateString)) {
      errors.push('Format de date invalide. Utilisez YYYY-MM-DD');
      return { valid: false, errors, warnings };
    }

    // Vérifier que c'est une date valide
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      errors.push('Date invalide');
      return { valid: false, errors, warnings };
    }

    // Vérifier que la date n'est pas trop dans le futur (max 1 an)
    const maxFutureDate = new Date();
    maxFutureDate.setFullYear(maxFutureDate.getFullYear() + 1);
    
    if (date > maxFutureDate) {
      errors.push('La date ne peut pas être plus d\'un an dans le futur');
      return { valid: false, errors, warnings };
    }

    // Vérifier que la date n'est pas trop ancienne (> 10 ans)
    const minDate = new Date();
    minDate.setFullYear(minDate.getFullYear() - 10);
    if (date < minDate) {
      warnings.push('La date est relativement ancienne (plus de 10 ans)');
    }

    return { valid: true, errors, warnings };
  }

  /**
   * Obtenir le label d'une entité
   */
  private getEntityLabel(type: 'student' | 'teacher' | 'employee'): string {
    switch (type) {
      case 'student':
        return 'L\'étudiant';
      case 'teacher':
        return 'L\'enseignant';
      case 'employee':
        return 'L\'employé';
      default:
        return 'L\'entité';
    }
  }

  /**
   * Gestion des erreurs réseau
   */
  handleNetworkError(error: any): { message: string; retry: boolean } {
    // Erreur de connexion
    if (error.message?.includes('Failed to fetch') || error.message?.includes('Network')) {
      return {
        message: 'Erreur de connexion. Vérifiez votre connexion internet et réessayez.',
        retry: true,
      };
    }

    // Timeout
    if (error.message?.includes('timeout')) {
      return {
        message: 'La requête a pris trop de temps. Réessayez.',
        retry: true,
      };
    }

    // Erreur serveur
    if (error.status >= 500) {
      return {
        message: 'Erreur serveur. Réessayez dans quelques instants.',
        retry: true,
      };
    }

    // Erreur client
    if (error.status >= 400 && error.status < 500) {
      return {
        message: 'Requête invalide. Vérifiez les données saisies.',
        retry: false,
      };
    }

    // Erreur inconnue
    return {
      message: `Erreur: ${error.message || 'Une erreur est survenue'}`,
      retry: false,
    };
  }

  /**
   * Wrapper pour les opérations avec gestion d'erreur réseau
   */
  async withNetworkErrorHandling<T>(
    operation: () => Promise<T>,
    options: {
      maxRetries?: number;
      retryDelay?: number;
      onError?: (error: any) => void;
    } = {}
  ): Promise<T> {
    const { maxRetries = 3, retryDelay = 1000, onError } = options;
    let lastError: any;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        const errorInfo = this.handleNetworkError(error);

        // Si l'erreur ne peut pas être réessayée, lancer immédiatement
        if (!errorInfo.retry) {
          if (onError) onError(error);
          throw error;
        }

        // Si c'est la dernière tentative, lancer l'erreur
        if (attempt === maxRetries - 1) {
          if (onError) onError(error);
          throw error;
        }

        // Attendre avant de réessayer
        await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
      }
    }

    throw lastError;
  }

  /**
   * Valider les données complètes d'un étudiant
   */
  async validateStudentComplete(
    student: Partial<Student>,
    excludeId?: number
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validation de base
    if (!student.first_name || student.first_name.trim() === '') {
      errors.push('Le prénom est requis');
    }
    if (!student.last_name || student.last_name.trim() === '') {
      errors.push('Le nom est requis');
    }
    if (!student.date_of_birth) {
      errors.push('La date de naissance est requise');
    }

    // Validation de la date de naissance
    if (student.date_of_birth) {
      const dateValidation = this.validateDateOfBirth(student.date_of_birth);
      errors.push(...dateValidation.errors);
      warnings.push(...dateValidation.warnings);
    }

    // Validation du téléphone du tuteur
    if ('guardian_phone' in student && student.guardian_phone) {
      const phoneValidation = this.validatePhone(student.guardian_phone);
      errors.push(...phoneValidation.errors);
      warnings.push(...phoneValidation.warnings);
    }

    // Validation de la date d'inscription
    if (student.enrollment_date) {
      const enrollmentValidation = this.validateEnrollmentDate(student.enrollment_date);
      errors.push(...enrollmentValidation.errors);
      warnings.push(...enrollmentValidation.warnings);
    }

    // Vérification des doublons
    if (student.first_name && student.last_name && student.date_of_birth) {
      const duplicateCheck = await this.checkStudentDuplicate(student, excludeId);
      if (duplicateCheck.isDuplicate) {
        errors.push(duplicateCheck.message || 'Un doublon a été détecté');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Valider les données complètes d'un enseignant
   */
  async validateTeacherComplete(
    teacher: Partial<Teacher>,
    excludeId?: number
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validation de base
    if (!teacher.first_name || teacher.first_name.trim() === '') {
      errors.push('Le prénom est requis');
    }
    if (!teacher.last_name || teacher.last_name.trim() === '') {
      errors.push('Le nom est requis');
    }

    // Validation de l'email
    if (teacher.email) {
      const emailValidation = this.validateEmail(teacher.email);
      errors.push(...emailValidation.errors);
      warnings.push(...emailValidation.warnings);
    }

    // Validation du téléphone
    if (teacher.phone) {
      const phoneValidation = this.validatePhone(teacher.phone);
      errors.push(...phoneValidation.errors);
      warnings.push(...phoneValidation.warnings);
    }

    // Vérification des doublons
    if (teacher.first_name && teacher.last_name) {
      const duplicateCheck = await this.checkTeacherDuplicate(teacher, excludeId);
      if (duplicateCheck.isDuplicate) {
        errors.push(duplicateCheck.message || 'Un doublon a été détecté');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Valider les données complètes d'un employé
   */
  async validateEmployeeComplete(
    employee: Partial<Employee>,
    excludeId?: number
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validation de base
    if (!employee.first_name || employee.first_name.trim() === '') {
      errors.push('Le prénom est requis');
    }
    if (!employee.last_name || employee.last_name.trim() === '') {
      errors.push('Le nom est requis');
    }

    // Validation du téléphone
    if (employee.phone) {
      const phoneValidation = this.validatePhone(employee.phone);
      errors.push(...phoneValidation.errors);
      warnings.push(...phoneValidation.warnings);
    }

    // Vérification des doublons
    if (employee.first_name && employee.last_name) {
      const duplicateCheck = await this.checkEmployeeDuplicate(employee, excludeId);
      if (duplicateCheck.isDuplicate) {
        errors.push(duplicateCheck.message || 'Un doublon a été détecté');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }
}

export const validationService = new ValidationService();
