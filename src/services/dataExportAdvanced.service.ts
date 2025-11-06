import * as XLSX from 'exceljs';
import { Student, Teacher, Employee } from '@/types';
import { db } from './database.service';

export interface ExportFilter {
  field: string;
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan' | 'between';
  value: any;
  value2?: any; // Pour l'opérateur 'between'
}

export interface ExportOptions {
  entityType: 'students' | 'teachers' | 'employees';
  format: 'csv' | 'excel' | 'json';
  filters?: ExportFilter[];
  fields?: string[]; // Champs spécifiques à exporter
  includePhotos?: boolean;
  includeStats?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

class DataExportAdvancedService {
  /**
   * Exporter des données avec filtres
   */
  async exportWithFilters(options: ExportOptions): Promise<Blob> {
    // Récupérer les données
    let data = await this.getData(options.entityType);

    // Appliquer les filtres
    if (options.filters && options.filters.length > 0) {
      data = this.applyFilters(data, options.filters);
    }

    // Trier les données
    if (options.sortBy) {
      data = this.sortData(data, options.sortBy, options.sortOrder || 'asc');
    }

    // Sélectionner les champs
    if (options.fields && options.fields.length > 0) {
      data = this.selectFields(data, options.fields);
    }

    // Exporter selon le format
    switch (options.format) {
      case 'csv':
        return this.exportToCSV(data, options);
      case 'excel':
        return await this.exportToExcel(data, options);
      case 'json':
        return this.exportToJSON(data, options);
      default:
        throw new Error('Format non supporté');
    }
  }

  /**
   * Récupérer les données selon le type
   */
  private async getData(entityType: string): Promise<any[]> {
    switch (entityType) {
      case 'students':
        return await db.getAllStudents();
      case 'teachers':
        return await db.getAllTeachers();
      case 'employees':
        return await db.getAllEmployees();
      default:
        return [];
    }
  }

  /**
   * Appliquer les filtres
   */
  private applyFilters(data: any[], filters: ExportFilter[]): any[] {
    return data.filter(item => {
      return filters.every(filter => {
        const value = item[filter.field];
        
        switch (filter.operator) {
          case 'equals':
            return value === filter.value;
          
          case 'contains':
            return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
          
          case 'startsWith':
            return String(value).toLowerCase().startsWith(String(filter.value).toLowerCase());
          
          case 'endsWith':
            return String(value).toLowerCase().endsWith(String(filter.value).toLowerCase());
          
          case 'greaterThan':
            return value > filter.value;
          
          case 'lessThan':
            return value < filter.value;
          
          case 'between':
            return value >= filter.value && value <= filter.value2;
          
          default:
            return true;
        }
      });
    });
  }

  /**
   * Trier les données
   */
  private sortData(data: any[], field: string, order: 'asc' | 'desc'): any[] {
    return [...data].sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];
      
      if (aVal === bVal) return 0;
      
      const comparison = aVal < bVal ? -1 : 1;
      return order === 'asc' ? comparison : -comparison;
    });
  }

  /**
   * Sélectionner les champs
   */
  private selectFields(data: any[], fields: string[]): any[] {
    return data.map(item => {
      const selected: any = {};
      fields.forEach(field => {
        if (field in item) {
          selected[field] = item[field];
        }
      });
      return selected;
    });
  }

  /**
   * Exporter en CSV
   */
  private exportToCSV(data: any[], options: ExportOptions): Blob {
    if (data.length === 0) {
      return new Blob(['Aucune donnée à exporter'], { type: 'text/csv' });
    }

    // En-têtes
    const headers = Object.keys(data[0]);
    const csvLines: string[] = [];
    
    // Ligne d'en-tête
    csvLines.push(headers.map(h => this.escapeCSV(h)).join(','));
    
    // Lignes de données
    data.forEach(item => {
      const values = headers.map(header => this.escapeCSV(item[header]));
      csvLines.push(values.join(','));
    });

    const csvContent = csvLines.join('\n');
    return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  }

  /**
   * Exporter en Excel
   */
  private async exportToExcel(data: any[], options: ExportOptions): Promise<Blob> {
    const workbook = new XLSX.Workbook();
    const worksheet = workbook.addWorksheet('Export');

    if (data.length === 0) {
      worksheet.addRow(['Aucune donnée à exporter']);
      const buffer = await workbook.xlsx.writeBuffer();
      return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }

    // En-têtes
    const headers = Object.keys(data[0]);
    worksheet.addRow(headers);

    // Styliser les en-têtes
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' },
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    // Données
    data.forEach(item => {
      const values = headers.map(header => item[header]);
      worksheet.addRow(values);
    });

    // Ajuster la largeur des colonnes
    worksheet.columns.forEach((column, index) => {
      let maxLength = headers[index].length;
      
      data.forEach(item => {
        const value = String(item[headers[index]] || '');
        if (value.length > maxLength) {
          maxLength = value.length;
        }
      });
      
      column.width = Math.min(maxLength + 2, 50);
    });

    // Ajouter des filtres
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: headers.length },
    };

    // Ajouter des statistiques si demandé
    if (options.includeStats) {
      const statsRow = worksheet.rowCount + 2;
      worksheet.getCell(`A${statsRow}`).value = 'Total:';
      worksheet.getCell(`A${statsRow}`).font = { bold: true };
      worksheet.getCell(`B${statsRow}`).value = data.length;
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /**
   * Exporter en JSON
   */
  private exportToJSON(data: any[], options: ExportOptions): Blob {
    const jsonContent = JSON.stringify(data, null, 2);
    return new Blob([jsonContent], { type: 'application/json' });
  }

  /**
   * Échapper les valeurs CSV
   */
  private escapeCSV(value: any): string {
    if (value === null || value === undefined) {
      return '';
    }
    
    const stringValue = String(value);
    
    // Si la valeur contient une virgule, des guillemets ou un retour à la ligne
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      // Échapper les guillemets et entourer de guillemets
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    
    return stringValue;
  }

  /**
   * Obtenir les champs disponibles pour un type d'entité
   */
  getAvailableFields(entityType: 'students' | 'teachers' | 'employees'): string[] {
    switch (entityType) {
      case 'students':
        return [
          'id', 'first_name', 'last_name', 'date_of_birth', 'gender',
          'place_of_birth', 'parent_name', 'parent_phone', 'parent_email',
          'email', 'phone', 'address', 'level', 'class_name',
          'enrollment_date', 'status', 'created_at', 'updated_at'
        ];
      case 'teachers':
        return [
          'id', 'first_name', 'last_name', 'subject', 'email', 'phone',
          'address', 'hire_date', 'status', 'created_at', 'updated_at'
        ];
      case 'employees':
        return [
          'id', 'first_name', 'last_name', 'position', 'email', 'phone',
          'address', 'hire_date', 'status', 'created_at', 'updated_at'
        ];
      default:
        return [];
    }
  }

  /**
   * Exporter avec des filtres prédéfinis
   */
  async exportActiveOnly(entityType: 'students' | 'teachers' | 'employees', format: 'csv' | 'excel' | 'json'): Promise<Blob> {
    return this.exportWithFilters({
      entityType,
      format,
      filters: [{ field: 'status', operator: 'equals', value: 'active' }],
    });
  }

  /**
   * Exporter par niveau (pour les étudiants)
   */
  async exportByLevel(level: string, format: 'csv' | 'excel' | 'json'): Promise<Blob> {
    return this.exportWithFilters({
      entityType: 'students',
      format,
      filters: [{ field: 'level', operator: 'equals', value: level }],
    });
  }

  /**
   * Exporter par classe (pour les étudiants)
   */
  async exportByClass(className: string, format: 'csv' | 'excel' | 'json'): Promise<Blob> {
    return this.exportWithFilters({
      entityType: 'students',
      format,
      filters: [{ field: 'class_name', operator: 'equals', value: className }],
    });
  }

  /**
   * Exporter par matière (pour les enseignants)
   */
  async exportBySubject(subject: string, format: 'csv' | 'excel' | 'json'): Promise<Blob> {
    return this.exportWithFilters({
      entityType: 'teachers',
      format,
      filters: [{ field: 'subject', operator: 'equals', value: subject }],
    });
  }

  /**
   * Exporter par poste (pour les employés)
   */
  async exportByPosition(position: string, format: 'csv' | 'excel' | 'json'): Promise<Blob> {
    return this.exportWithFilters({
      entityType: 'employees',
      format,
      filters: [{ field: 'position', operator: 'equals', value: position }],
    });
  }

  /**
   * Exporter les nouvelles inscriptions (derniers 30 jours)
   */
  async exportRecentEnrollments(format: 'csv' | 'excel' | 'json'): Promise<Blob> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateString = thirtyDaysAgo.toISOString().split('T')[0];

    return this.exportWithFilters({
      entityType: 'students',
      format,
      filters: [{ field: 'enrollment_date', operator: 'greaterThan', value: dateString }],
      sortBy: 'enrollment_date',
      sortOrder: 'desc',
    });
  }

  /**
   * Télécharger le fichier exporté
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
   * Générer un nom de fichier pour l'export
   */
  generateFilename(entityType: string, format: string): string {
    const date = new Date().toISOString().split('T')[0];
    const time = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
    const extension = format === 'excel' ? 'xlsx' : format;
    
    return `export_${entityType}_${date}_${time}.${extension}`;
  }
}

export const dataExportAdvancedService = new DataExportAdvancedService();
