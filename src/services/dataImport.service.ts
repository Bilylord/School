import * as XLSX from 'exceljs';
import { Student, Teacher, Employee } from '@/types';
import { db } from './database.service';

export interface ImportValidationError {
  row: number;
  field: string;
  value: any;
  message: string;
}

export interface ImportResult {
  success: boolean;
  imported: number;
  skipped: number;
  errors: ImportValidationError[];
  duplicates: number;
}

export type ImportEntityType = 'students' | 'teachers' | 'employees';

class DataImportService {
  /**
   * Importer des données depuis un fichier CSV
   */
  async importFromCSV(
    file: File,
    entityType: ImportEntityType,
    options: {
      skipDuplicates?: boolean;
      updateExisting?: boolean;
      validateOnly?: boolean;
    } = {}
  ): Promise<ImportResult> {
    const text = await file.text();
    const lines = text.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) {
      return {
        success: false,
        imported: 0,
        skipped: 0,
        errors: [{ row: 0, field: 'file', value: '', message: 'Fichier vide' }],
        duplicates: 0,
      };
    }

    // Parser le CSV
    const headers = this.parseCSVLine(lines[0]);
    const rows = lines.slice(1).map(line => this.parseCSVLine(line));

    return this.processImport(headers, rows, entityType, options);
  }

  /**
   * Importer des données depuis un fichier Excel
   */
  async importFromExcel(
    file: File,
    entityType: ImportEntityType,
    options: {
      skipDuplicates?: boolean;
      updateExisting?: boolean;
      validateOnly?: boolean;
      sheetName?: string;
    } = {}
  ): Promise<ImportResult> {
    const buffer = await file.arrayBuffer();
    const workbook = new XLSX.Workbook();
    await workbook.xlsx.load(buffer);

    // Utiliser la première feuille ou celle spécifiée
    const worksheet = options.sheetName
      ? workbook.getWorksheet(options.sheetName)
      : workbook.worksheets[0];

    if (!worksheet) {
      return {
        success: false,
        imported: 0,
        skipped: 0,
        errors: [{ row: 0, field: 'file', value: '', message: 'Aucune feuille trouvée' }],
        duplicates: 0,
      };
    }

    // Extraire les données
    const rows: any[][] = [];
    let headers: string[] = [];

    worksheet.eachRow((row, rowNumber) => {
      const values = row.values as any[];
      // Supprimer le premier élément (index 0 est undefined dans ExcelJS)
      const cleanValues = values.slice(1);
      
      if (rowNumber === 1) {
        headers = cleanValues.map(v => String(v || '').trim());
      } else {
        rows.push(cleanValues);
      }
    });

    return this.processImport(headers, rows, entityType, options);
  }

  /**
   * Traiter l'import des données
   */
  private async processImport(
    headers: string[],
    rows: any[][],
    entityType: ImportEntityType,
    options: {
      skipDuplicates?: boolean;
      updateExisting?: boolean;
      validateOnly?: boolean;
    }
  ): Promise<ImportResult> {
    const errors: ImportValidationError[] = [];
    let imported = 0;
    let skipped = 0;
    let duplicates = 0;

    // Valider les en-têtes
    const requiredFields = this.getRequiredFields(entityType);
    const missingFields = requiredFields.filter(field => !headers.includes(field));
    
    if (missingFields.length > 0) {
      return {
        success: false,
        imported: 0,
        skipped: 0,
        errors: [{
          row: 0,
          field: 'headers',
          value: headers.join(', '),
          message: `Champs manquants: ${missingFields.join(', ')}`,
        }],
        duplicates: 0,
      };
    }

    // Traiter chaque ligne
    for (let i = 0; i < rows.length; i++) {
      const rowNumber = i + 2; // +2 car ligne 1 = headers, et index commence à 0
      const row = rows[i];

      // Créer un objet à partir de la ligne
      const data: any = {};
      headers.forEach((header, index) => {
        data[header] = row[index];
      });

      // Valider la ligne
      const validationErrors = this.validateRow(data, entityType, rowNumber);
      if (validationErrors.length > 0) {
        errors.push(...validationErrors);
        skipped++;
        continue;
      }

      // Vérifier les doublons
      const isDuplicate = await this.checkDuplicate(data, entityType);
      if (isDuplicate) {
        duplicates++;
        if (options.skipDuplicates) {
          skipped++;
          continue;
        }
        if (!options.updateExisting) {
          errors.push({
            row: rowNumber,
            field: 'duplicate',
            value: data.first_name + ' ' + data.last_name,
            message: 'Doublon détecté',
          });
          skipped++;
          continue;
        }
      }

      // Mode validation uniquement
      if (options.validateOnly) {
        imported++;
        continue;
      }

      // Importer la donnée
      try {
        const entity = this.mapToEntity(data, entityType);
        
        if (isDuplicate && options.updateExisting) {
          await this.updateEntity(entity, entityType);
        } else {
          await this.createEntity(entity, entityType);
        }
        
        imported++;
      } catch (error) {
        errors.push({
          row: rowNumber,
          field: 'import',
          value: data,
          message: (error as Error).message,
        });
        skipped++;
      }
    }

    return {
      success: errors.length === 0,
      imported,
      skipped,
      errors,
      duplicates,
    };
  }

  /**
   * Parser une ligne CSV
   */
  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }

  /**
   * Obtenir les champs requis pour un type d'entité
   */
  private getRequiredFields(entityType: ImportEntityType): string[] {
    switch (entityType) {
      case 'students':
        return ['first_name', 'last_name', 'date_of_birth', 'gender'];
      case 'teachers':
        return ['first_name', 'last_name', 'subject'];
      case 'employees':
        return ['first_name', 'last_name', 'position'];
      default:
        return [];
    }
  }

  /**
   * Valider une ligne de données
   */
  private validateRow(data: any, entityType: ImportEntityType, rowNumber: number): ImportValidationError[] {
    const errors: ImportValidationError[] = [];

    // Validation commune
    if (!data.first_name || data.first_name.trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'first_name',
        value: data.first_name,
        message: 'Prénom requis',
      });
    }

    if (!data.last_name || data.last_name.trim() === '') {
      errors.push({
        row: rowNumber,
        field: 'last_name',
        value: data.last_name,
        message: 'Nom requis',
      });
    }

    // Validation spécifique par type
    switch (entityType) {
      case 'students':
        if (!data.date_of_birth) {
          errors.push({
            row: rowNumber,
            field: 'date_of_birth',
            value: data.date_of_birth,
            message: 'Date de naissance requise',
          });
        } else if (!this.isValidDate(data.date_of_birth)) {
          errors.push({
            row: rowNumber,
            field: 'date_of_birth',
            value: data.date_of_birth,
            message: 'Date de naissance invalide (format: YYYY-MM-DD)',
          });
        }

        if (!data.gender || !['M', 'F', 'Autre'].includes(data.gender)) {
          errors.push({
            row: rowNumber,
            field: 'gender',
            value: data.gender,
            message: 'Genre invalide (M, F, ou Autre)',
          });
        }
        break;

      case 'teachers':
        if (!data.subject || data.subject.trim() === '') {
          errors.push({
            row: rowNumber,
            field: 'subject',
            value: data.subject,
            message: 'Matière requise',
          });
        }
        break;

      case 'employees':
        if (!data.position || data.position.trim() === '') {
          errors.push({
            row: rowNumber,
            field: 'position',
            value: data.position,
            message: 'Poste requis',
          });
        }
        break;
    }

    // Validation email si présent
    if (data.email && !this.isValidEmail(data.email)) {
      errors.push({
        row: rowNumber,
        field: 'email',
        value: data.email,
        message: 'Email invalide',
      });
    }

    // Validation téléphone si présent
    if (data.phone && !this.isValidPhone(data.phone)) {
      errors.push({
        row: rowNumber,
        field: 'phone',
        value: data.phone,
        message: 'Téléphone invalide',
      });
    }

    return errors;
  }

  /**
   * Vérifier si une donnée est un doublon
   */
  private async checkDuplicate(data: any, entityType: ImportEntityType): Promise<boolean> {
    try {
      switch (entityType) {
        case 'students': {
          const students = await db.getAllStudents();
          return students.some((s: Student) =>
            s.first_name.toLowerCase() === data.first_name.toLowerCase() &&
            s.last_name.toLowerCase() === data.last_name.toLowerCase() &&
            s.date_of_birth === data.date_of_birth
          );
        }
        case 'teachers': {
          const teachers = await db.getAllTeachers();
          return teachers.some((t: Teacher) =>
            t.first_name.toLowerCase() === data.first_name.toLowerCase() &&
            t.last_name.toLowerCase() === data.last_name.toLowerCase()
          );
        }
        case 'employees': {
          const employees = await db.getAllEmployees();
          return employees.some((e: Employee) =>
            e.first_name.toLowerCase() === data.first_name.toLowerCase() &&
            e.last_name.toLowerCase() === data.last_name.toLowerCase()
          );
        }
        default:
          return false;
      }
    } catch {
      return false;
    }
  }

  /**
   * Mapper les données vers une entité
   */
  private mapToEntity(data: any, entityType: ImportEntityType): Partial<Student | Teacher | Employee> {
    const base = {
      first_name: data.first_name?.trim(),
      last_name: data.last_name?.trim(),
      email: data.email?.trim() || undefined,
      phone: data.phone?.trim() || undefined,
      address: data.address?.trim() || undefined,
    };

    switch (entityType) {
      case 'students':
        return {
          ...base,
          date_of_birth: data.date_of_birth,
          gender: data.gender,
          place_of_birth: data.place_of_birth?.trim() || undefined,
          parent_name: data.parent_name?.trim() || undefined,
          parent_phone: data.parent_phone?.trim() || undefined,
          parent_email: data.parent_email?.trim() || undefined,
          level: data.level?.trim() || undefined,
          class_name: data.class_name?.trim() || undefined,
          enrollment_date: data.enrollment_date || new Date().toISOString().split('T')[0],
          status: data.status || 'active',
        } as Partial<Student>;

      case 'teachers':
        return {
          ...base,
          subject: data.subject?.trim(),
          hire_date: data.hire_date || new Date().toISOString().split('T')[0],
          status: data.status || 'active',
        } as Partial<Teacher>;

      case 'employees':
        return {
          ...base,
          position: data.position?.trim(),
          hire_date: data.hire_date || new Date().toISOString().split('T')[0],
          status: data.status || 'active',
        } as Partial<Employee>;

      default:
        return base;
    }
  }

  /**
   * Créer une entité
   */
  private async createEntity(entity: any, entityType: ImportEntityType): Promise<void> {
    switch (entityType) {
      case 'students':
        await db.createStudent(entity);
        break;
      case 'teachers':
        await db.createTeacher(entity);
        break;
      case 'employees':
        await db.createEmployee(entity);
        break;
    }
  }

  /**
   * Mettre à jour une entité
   */
  private async updateEntity(entity: any, entityType: ImportEntityType): Promise<void> {
    // Trouver l'entité existante
    let existing: any;
    
    switch (entityType) {
      case 'students': {
        const students = await db.getAllStudents();
        existing = students.find((s: Student) =>
          s.first_name.toLowerCase() === entity.first_name.toLowerCase() &&
          s.last_name.toLowerCase() === entity.last_name.toLowerCase() &&
          s.date_of_birth === entity.date_of_birth
        );
        if (existing) {
          await db.updateStudent(existing.id, entity);
        }
        break;
      }
      case 'teachers': {
        const teachers = await db.getAllTeachers();
        existing = teachers.find((t: Teacher) =>
          t.first_name.toLowerCase() === entity.first_name.toLowerCase() &&
          t.last_name.toLowerCase() === entity.last_name.toLowerCase()
        );
        if (existing) {
          await db.updateTeacher(existing.id, entity);
        }
        break;
      }
      case 'employees': {
        const employees = await db.getAllEmployees();
        existing = employees.find((e: Employee) =>
          e.first_name.toLowerCase() === entity.first_name.toLowerCase() &&
          e.last_name.toLowerCase() === entity.last_name.toLowerCase()
        );
        if (existing) {
          await db.updateEmployee(existing.id, entity);
        }
        break;
      }
    }
  }

  /**
   * Valider une date
   */
  private isValidDate(dateString: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) return false;
    
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  }

  /**
   * Valider un email
   */
  private isValidEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  /**
   * Valider un téléphone
   */
  private isValidPhone(phone: string): boolean {
    // Accepter différents formats de téléphone
    const cleaned = phone.replace(/[\s\-\(\)\.]/g, '');
    return /^\+?\d{8,15}$/.test(cleaned);
  }

  /**
   * Générer un modèle CSV pour l'import
   */
  generateCSVTemplate(entityType: ImportEntityType): string {
    const headers = this.getTemplateHeaders(entityType);
    const example = this.getTemplateExample(entityType);
    
    return headers.join(',') + '\n' + example.join(',');
  }

  /**
   * Générer un modèle Excel pour l'import
   */
  async generateExcelTemplate(entityType: ImportEntityType): Promise<Blob> {
    const workbook = new XLSX.Workbook();
    const worksheet = workbook.addWorksheet('Import');

    const headers = this.getTemplateHeaders(entityType);
    const example = this.getTemplateExample(entityType);

    // Ajouter les en-têtes
    worksheet.addRow(headers);
    
    // Ajouter un exemple
    worksheet.addRow(example);

    // Styliser les en-têtes
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    // Ajuster la largeur des colonnes
    worksheet.columns.forEach(column => {
      column.width = 20;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /**
   * Obtenir les en-têtes du modèle
   */
  private getTemplateHeaders(entityType: ImportEntityType): string[] {
    const common = ['first_name', 'last_name', 'email', 'phone', 'address'];
    
    switch (entityType) {
      case 'students':
        return [...common, 'date_of_birth', 'gender', 'place_of_birth', 'parent_name', 'parent_phone', 'parent_email', 'level', 'class_name', 'enrollment_date', 'status'];
      case 'teachers':
        return [...common, 'subject', 'hire_date', 'status'];
      case 'employees':
        return [...common, 'position', 'hire_date', 'status'];
      default:
        return common;
    }
  }

  /**
   * Obtenir un exemple pour le modèle
   */
  private getTemplateExample(entityType: ImportEntityType): string[] {
    switch (entityType) {
      case 'students':
        return ['Jean', 'Dupont', 'jean.dupont@email.com', '+243 123 456 789', '123 Rue Example', '2010-05-15', 'M', 'Kinshasa', 'Marie Dupont', '+243 987 654 321', 'marie@email.com', 'Primaire', '3ème A', '2024-09-01', 'active'];
      case 'teachers':
        return ['Marie', 'Martin', 'marie.martin@email.com', '+243 111 222 333', '456 Avenue Example', 'Mathématiques', '2020-09-01', 'active'];
      case 'employees':
        return ['Paul', 'Bernard', 'paul.bernard@email.com', '+243 444 555 666', '789 Boulevard Example', 'Secrétaire', '2021-01-15', 'active'];
      default:
        return [];
    }
  }
}

export const dataImportService = new DataImportService();
