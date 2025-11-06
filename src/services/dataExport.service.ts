import { localStorageService } from './localStorage.service';

/**
 * Service pour l'export et l'import de données
 */

export interface ExportData {
  metadata: {
    app_name: string;
    app_version: string;
    export_date: string;
    school_name: string;
    school_year: string;
  };
  statistics: {
    total_students: number;
    total_teachers: number;
    total_employees: number;
    total_payments: number;
    total_student_payments: number;
  };
  data: {
    students: any[];
    teachers: any[];
    employees: any[];
    payments: any[];
    studentPayments: any[];
    schoolYearConfigs: any[];
    settings: any[];
  };
}

export class DataExportService {
  /**
   * Obtenir les statistiques actuelles
   */
  getStatistics() {
    return {
      total_students: localStorageService.getAllStudents().length,
      total_teachers: localStorageService.getAllTeachers().length,
      total_employees: localStorageService.getAllEmployees().length,
      total_payments: localStorageService.getAllMonthlyPayments().length,
      total_student_payments: localStorageService.getAllStudentPayments().length,
    };
  }

  /**
   * Exporter toutes les données
   */
  exportAllData(): void {
    const schoolInfo = localStorageService.getSchoolInfo();
    const academicConfig = localStorageService.getAcademicConfig();

    const data: ExportData = {
      metadata: {
        app_name: 'Oisillons Bleu',
        app_version: '1.0.0',
        export_date: new Date().toISOString(),
        school_name: schoolInfo.name,
        school_year: academicConfig.current_year,
      },
      statistics: this.getStatistics(),
      data: {
        students: localStorageService.getAllStudents(),
        teachers: localStorageService.getAllTeachers(),
        employees: localStorageService.getAllEmployees(),
        payments: localStorageService.getAllMonthlyPayments(),
        studentPayments: localStorageService.getAllStudentPayments(),
        schoolYearConfigs: localStorageService.getAllSchoolYearConfigs(),
        settings: localStorageService.getAllSettings(),
      },
    };

    // Créer le blob et télécharger
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Format: oisillons-backup-2024-10-21-143055.json
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    link.href = url;
    link.download = `oisillons-backup-${timestamp}.json`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Sauvegarder la date du dernier backup
    localStorageService.setSetting('system', 'last_backup', new Date().toISOString());
  }

  /**
   * Valider le fichier d'import
   */
  validateImportFile(data: any): { valid: boolean; error?: string } {
    // Vérifier la structure de base
    if (!data || typeof data !== 'object') {
      return { valid: false, error: 'Le fichier ne contient pas de données valides' };
    }

    if (!data.metadata || !data.data) {
      return { valid: false, error: 'Format de fichier invalide - structure incorrecte' };
    }

    // Vérifier que c'est bien un fichier Oisillons Bleu
    if (data.metadata.app_name !== 'Oisillons Bleu') {
      return { 
        valid: false, 
        error: 'Ce fichier ne provient pas d\'Oisillons Bleu' 
      };
    }

    // Vérifier que les données essentielles sont présentes
    if (!data.data.students && !data.data.teachers && !data.data.employees) {
      return { 
        valid: false, 
        error: 'Le fichier ne contient aucune donnée à importer' 
      };
    }

    return { valid: true };
  }

  /**
   * Importer les données
   */
  async importData(data: ExportData): Promise<void> {
    // Valider d'abord
    const validation = this.validateImportFile(data);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    try {
      // Importer chaque type de données
      if (data.data.students && Array.isArray(data.data.students)) {
        localStorage.setItem('oisillons_students', JSON.stringify(data.data.students));
      }

      if (data.data.teachers && Array.isArray(data.data.teachers)) {
        localStorage.setItem('oisillons_teachers', JSON.stringify(data.data.teachers));
      }

      if (data.data.employees && Array.isArray(data.data.employees)) {
        localStorage.setItem('oisillons_employees', JSON.stringify(data.data.employees));
      }

      if (data.data.payments && Array.isArray(data.data.payments)) {
        localStorage.setItem('oisillons_payments', JSON.stringify(data.data.payments));
      }

      if (data.data.studentPayments && Array.isArray(data.data.studentPayments)) {
        localStorage.setItem('oisillons_student_payments', JSON.stringify(data.data.studentPayments));
      }

      if (data.data.schoolYearConfigs && Array.isArray(data.data.schoolYearConfigs)) {
        localStorage.setItem('oisillons_school_year_configs', JSON.stringify(data.data.schoolYearConfigs));
      }

      if (data.data.settings && Array.isArray(data.data.settings)) {
        localStorage.setItem('oisillons_settings', JSON.stringify(data.data.settings));
      }

      // Sauvegarder la date de la dernière restauration
      localStorageService.setSetting('system', 'last_restore', new Date().toISOString());
    } catch (error) {
      throw new Error('Erreur lors de l\'import des données: ' + (error as Error).message);
    }
  }

  /**
   * Exporter des données sélectionnées
   */
  exportSelectedData(selections: {
    students: boolean;
    teachers: boolean;
    employees: boolean;
    payments: boolean;
    settings: boolean;
  }): void {
    const schoolInfo = localStorageService.getSchoolInfo();
    const academicConfig = localStorageService.getAcademicConfig();

    const data: any = {
      metadata: {
        app_name: 'Oisillons Bleu',
        app_version: '1.0.0',
        export_date: new Date().toISOString(),
        school_name: schoolInfo.name,
        school_year: academicConfig.current_year,
        export_type: 'selective',
      },
      statistics: {},
      data: {},
    };

    // Exporter uniquement les données sélectionnées
    if (selections.students) {
      data.data.students = localStorageService.getAllStudents();
      data.statistics.total_students = data.data.students.length;
    }

    if (selections.teachers) {
      data.data.teachers = localStorageService.getAllTeachers();
      data.statistics.total_teachers = data.data.teachers.length;
    }

    if (selections.employees) {
      data.data.employees = localStorageService.getAllEmployees();
      data.statistics.total_employees = data.data.employees.length;
    }

    if (selections.payments) {
      data.data.payments = localStorageService.getAllMonthlyPayments();
      data.data.studentPayments = localStorageService.getAllStudentPayments();
      data.statistics.total_payments = data.data.payments.length;
      data.statistics.total_student_payments = data.data.studentPayments.length;
    }

    if (selections.settings) {
      data.data.settings = localStorageService.getAllSettings();
      data.data.schoolYearConfigs = localStorageService.getAllSchoolYearConfigs();
    }

    // Créer le blob et télécharger
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    link.href = url;
    link.download = `oisillons-backup-selective-${timestamp}.json`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export const dataExportService = new DataExportService();
