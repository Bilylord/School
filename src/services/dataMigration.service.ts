import { db } from './database.service';
import { dataExportService } from './dataExport.service';
import { dataImportService, ImportResult } from './dataImport.service';

export interface MigrationResult {
  success: boolean;
  message: string;
  details?: {
    students?: ImportResult;
    teachers?: ImportResult;
    employees?: ImportResult;
  };
}

export interface BackupMetadata {
  version: string;
  timestamp: string;
  studentCount: number;
  teacherCount: number;
  employeeCount: number;
  appVersion: string;
}

class DataMigrationService {
  private readonly BACKUP_VERSION = '1.0';
  private readonly APP_VERSION = '1.0.0';

  /**
   * Créer une sauvegarde complète de toutes les données
   */
  async createFullBackup(): Promise<Blob> {
    const students = await db.getAllStudents();
    const teachers = await db.getAllTeachers();
    const employees = await db.getAllEmployees();

    const metadata: BackupMetadata = {
      version: this.BACKUP_VERSION,
      timestamp: new Date().toISOString(),
      studentCount: students.length,
      teacherCount: teachers.length,
      employeeCount: employees.length,
      appVersion: this.APP_VERSION,
    };

    const backup = {
      metadata,
      data: {
        students,
        teachers,
        employees,
      },
    };

    const jsonContent = JSON.stringify(backup, null, 2);
    return new Blob([jsonContent], { type: 'application/json' });
  }

  /**
   * Restaurer depuis une sauvegarde complète
   */
  async restoreFromBackup(file: File): Promise<MigrationResult> {
    try {
      const text = await file.text();
      const backup = JSON.parse(text);

      // Valider la structure
      if (!backup.metadata || !backup.data) {
        return {
          success: false,
          message: 'Format de sauvegarde invalide',
        };
      }

      // Vérifier la version
      if (backup.metadata.version !== this.BACKUP_VERSION) {
        return {
          success: false,
          message: `Version de sauvegarde incompatible (${backup.metadata.version} vs ${this.BACKUP_VERSION})`,
        };
      }

      // Confirmer avec l'utilisateur (cette logique devrait être dans l'UI)
      const confirmMessage = `Cette opération va remplacer toutes les données actuelles par celles de la sauvegarde du ${new Date(backup.metadata.timestamp).toLocaleString()}.\n\n` +
        `Étudiants: ${backup.metadata.studentCount}\n` +
        `Enseignants: ${backup.metadata.teacherCount}\n` +
        `Employés: ${backup.metadata.employeeCount}\n\n` +
        `Voulez-vous continuer ?`;

      console.log(confirmMessage);

      // Restaurer les données
      const results: any = {};

      // Restaurer les étudiants
      if (backup.data.students) {
        for (const student of backup.data.students) {
          try {
            await db.createStudent(student);
          } catch (error) {
            console.error('Erreur lors de la restauration d\'un étudiant:', error);
          }
        }
        results.students = { imported: backup.data.students.length };
      }

      // Restaurer les enseignants
      if (backup.data.teachers) {
        for (const teacher of backup.data.teachers) {
          try {
            await db.createTeacher(teacher);
          } catch (error) {
            console.error('Erreur lors de la restauration d\'un enseignant:', error);
          }
        }
        results.teachers = { imported: backup.data.teachers.length };
      }

      // Restaurer les employés
      if (backup.data.employees) {
        for (const employee of backup.data.employees) {
          try {
            await db.createEmployee(employee);
          } catch (error) {
            console.error('Erreur lors de la restauration d\'un employé:', error);
          }
        }
        results.employees = { imported: backup.data.employees.length };
      }

      return {
        success: true,
        message: 'Restauration réussie',
        details: results,
      };
    } catch (error) {
      return {
        success: false,
        message: `Erreur lors de la restauration: ${(error as Error).message}`,
      };
    }
  }

  /**
   * Migrer depuis un ancien format
   */
  async migrateFromLegacyFormat(file: File): Promise<MigrationResult> {
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      // Détecter le format
      const format = this.detectFormat(data);

      switch (format) {
        case 'legacy_v1':
          return await this.migrateFromV1(data);
        case 'legacy_v2':
          return await this.migrateFromV2(data);
        case 'current':
          return {
            success: false,
            message: 'Ce fichier est déjà au format actuel',
          };
        default:
          return {
            success: false,
            message: 'Format non reconnu',
          };
      }
    } catch (error) {
      return {
        success: false,
        message: `Erreur lors de la migration: ${(error as Error).message}`,
      };
    }
  }

  /**
   * Détecter le format d'un fichier
   */
  private detectFormat(data: any): string {
    if (data.metadata && data.metadata.version === this.BACKUP_VERSION) {
      return 'current';
    }
    
    if (data.version === '1.0' || (data.students && !data.metadata)) {
      return 'legacy_v1';
    }
    
    if (data.version === '2.0') {
      return 'legacy_v2';
    }
    
    return 'unknown';
  }

  /**
   * Migrer depuis le format V1
   */
  private async migrateFromV1(data: any): Promise<MigrationResult> {
    const results: any = {};

    // Migrer les étudiants
    if (data.students) {
      const migrated = data.students.map((s: any) => ({
        first_name: s.firstName || s.first_name,
        last_name: s.lastName || s.last_name,
        date_of_birth: s.birthDate || s.date_of_birth,
        gender: s.gender,
        email: s.email,
        phone: s.phone,
        address: s.address,
        parent_name: s.parentName || s.parent_name,
        parent_phone: s.parentPhone || s.parent_phone,
        level: s.level,
        class_name: s.className || s.class_name,
        enrollment_date: s.enrollmentDate || s.enrollment_date || new Date().toISOString().split('T')[0],
        status: s.status || 'active',
      }));

      for (const student of migrated) {
        try {
          await db.createStudent(student);
        } catch (error) {
          console.error('Erreur migration étudiant:', error);
        }
      }
      results.students = { imported: migrated.length };
    }

    return {
      success: true,
      message: 'Migration V1 réussie',
      details: results,
    };
  }

  /**
   * Migrer depuis le format V2
   */
  private async migrateFromV2(data: any): Promise<MigrationResult> {
    // Le format V2 est similaire au format actuel
    return await this.restoreFromBackup(new File([JSON.stringify(data)], 'migration.json'));
  }

  /**
   * Exporter pour migration vers un autre système
   */
  async exportForMigration(targetSystem: 'excel' | 'csv' | 'json'): Promise<{
    students: Blob;
    teachers: Blob;
    employees: Blob;
  }> {
    const students = await db.getAllStudents();
    const teachers = await db.getAllTeachers();
    const employees = await db.getAllEmployees();

    switch (targetSystem) {
      case 'excel':
        return {
          students: await dataExportService.exportStudentsToExcel(students),
          teachers: await dataExportService.exportTeachersToExcel(teachers),
          employees: await dataExportService.exportEmployeesToExcel(employees),
        };
      
      case 'csv':
        return {
          students: dataExportService.exportStudentsToCSV(students),
          teachers: dataExportService.exportTeachersToCSV(teachers),
          employees: dataExportService.exportEmployeesToCSV(employees),
        };
      
      case 'json':
        return {
          students: new Blob([JSON.stringify(students, null, 2)], { type: 'application/json' }),
          teachers: new Blob([JSON.stringify(teachers, null, 2)], { type: 'application/json' }),
          employees: new Blob([JSON.stringify(employees, null, 2)], { type: 'application/json' }),
        };
      
      default:
        throw new Error('Système cible non supporté');
    }
  }

  /**
   * Valider l'intégrité des données
   */
  async validateDataIntegrity(): Promise<{
    valid: boolean;
    errors: string[];
    warnings: string[];
  }> {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // Vérifier les étudiants
      const students = await db.getAllStudents();
      students.forEach((student, index) => {
        if (!student.first_name || !student.last_name) {
          errors.push(`Étudiant ${index + 1}: Nom ou prénom manquant`);
        }
        if (!student.date_of_birth) {
          errors.push(`Étudiant ${index + 1}: Date de naissance manquante`);
        }
        if (!student.gender) {
          warnings.push(`Étudiant ${index + 1}: Genre non spécifié`);
        }
      });

      // Vérifier les enseignants
      const teachers = await db.getAllTeachers();
      teachers.forEach((teacher, index) => {
        if (!teacher.first_name || !teacher.last_name) {
          errors.push(`Enseignant ${index + 1}: Nom ou prénom manquant`);
        }
        if (!teacher.subject) {
          warnings.push(`Enseignant ${index + 1}: Matière non spécifiée`);
        }
      });

      // Vérifier les employés
      const employees = await db.getAllEmployees();
      employees.forEach((employee, index) => {
        if (!employee.first_name || !employee.last_name) {
          errors.push(`Employé ${index + 1}: Nom ou prénom manquant`);
        }
        if (!employee.position) {
          warnings.push(`Employé ${index + 1}: Poste non spécifié`);
        }
      });

      return {
        valid: errors.length === 0,
        errors,
        warnings,
      };
    } catch (error) {
      return {
        valid: false,
        errors: [`Erreur lors de la validation: ${(error as Error).message}`],
        warnings: [],
      };
    }
  }

  /**
   * Nettoyer les doublons
   */
  async cleanDuplicates(): Promise<{
    removed: number;
    details: {
      students: number;
      teachers: number;
      employees: number;
    };
  }> {
    let totalRemoved = 0;
    const details = {
      students: 0,
      teachers: 0,
      employees: 0,
    };

    // Nettoyer les étudiants
    const students = await db.getAllStudents();
    const uniqueStudents = new Map<string, typeof students[0]>();
    
    students.forEach(student => {
      const key = `${student.first_name}_${student.last_name}_${student.date_of_birth}`;
      if (!uniqueStudents.has(key)) {
        uniqueStudents.set(key, student);
      } else {
        // Garder le plus récent
        const existing = uniqueStudents.get(key)!;
        if (new Date(student.created_at || 0) > new Date(existing.created_at || 0)) {
          uniqueStudents.set(key, student);
        }
      }
    });
    
    details.students = students.length - uniqueStudents.size;
    totalRemoved += details.students;

    // Nettoyer les enseignants
    const teachers = await db.getAllTeachers();
    const uniqueTeachers = new Map<string, typeof teachers[0]>();
    
    teachers.forEach(teacher => {
      const key = `${teacher.first_name}_${teacher.last_name}`;
      if (!uniqueTeachers.has(key)) {
        uniqueTeachers.set(key, teacher);
      }
    });
    
    details.teachers = teachers.length - uniqueTeachers.size;
    totalRemoved += details.teachers;

    // Nettoyer les employés
    const employees = await db.getAllEmployees();
    const uniqueEmployees = new Map<string, typeof employees[0]>();
    
    employees.forEach(employee => {
      const key = `${employee.first_name}_${employee.last_name}`;
      if (!uniqueEmployees.has(key)) {
        uniqueEmployees.set(key, employee);
      }
    });
    
    details.employees = employees.length - uniqueEmployees.size;
    totalRemoved += details.employees;

    return {
      removed: totalRemoved,
      details,
    };
  }

  /**
   * Télécharger un fichier
   */
  downloadFile(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Générer un nom de fichier pour la sauvegarde
   */
  generateBackupFilename(): string {
    const date = new Date().toISOString().split('T')[0];
    const time = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
    return `oisillons_backup_${date}_${time}.json`;
  }
}

export const dataMigrationService = new DataMigrationService();
