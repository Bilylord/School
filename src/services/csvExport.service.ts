import { Teacher, Employee } from '@/types';

/**
 * Service pour l'export et l'import CSV de professeurs et employés
 */

export class CSVExportService {
  /**
   * Convertir un tableau en CSV
   */
  private arrayToCSV(data: any[], headers: string[]): string {
    const csvRows = [];
    
    // Ajouter les en-têtes
    csvRows.push(headers.join(','));
    
    // Ajouter les données
    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        // Échapper les virgules et guillemets
        const escaped = ('' + value).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
  }

  /**
   * Télécharger un fichier CSV
   */
  private downloadCSV(content: string, filename: string): void {
    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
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
   * Exporter les professeurs en CSV
   */
  exportTeachers(teachers: Teacher[]): void {
    const headers = [
      'id',
      'first_name',
      'last_name',
      'role',
      'phone',
      'email',
      'hire_date',
      'salary',
      'status',
      'created_at'
    ];

    const csv = this.arrayToCSV(teachers, headers);
    const timestamp = new Date().toISOString().split('T')[0];
    this.downloadCSV(csv, `professeurs-${timestamp}.csv`);
  }

  /**
   * Exporter les employés en CSV
   */
  exportEmployees(employees: Employee[]): void {
    const headers = [
      'id',
      'first_name',
      'last_name',
      'role',
      'phone',
      'hire_date',
      'salary',
      'status',
      'created_at'
    ];

    const csv = this.arrayToCSV(employees, headers);
    const timestamp = new Date().toISOString().split('T')[0];
    this.downloadCSV(csv, `employes-${timestamp}.csv`);
  }

  /**
   * Parser un fichier CSV
   */
  private parseCSV(text: string): any[] {
    const lines = text.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      
      const values = [];
      let currentValue = '';
      let insideQuotes = false;

      for (let j = 0; j < lines[i].length; j++) {
        const char = lines[i][j];
        
        if (char === '"') {
          insideQuotes = !insideQuotes;
        } else if (char === ',' && !insideQuotes) {
          values.push(currentValue.trim().replace(/^"|"$/g, ''));
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim().replace(/^"|"$/g, ''));

      const row: any = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      data.push(row);
    }

    return data;
  }

  /**
   * Importer les professeurs depuis un fichier CSV
   */
  async importTeachers(file: File): Promise<Omit<Teacher, 'id' | 'created_at' | 'updated_at'>[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const data = this.parseCSV(text);
          
          const teachers = data.map(row => ({
            first_name: row.first_name || '',
            last_name: row.last_name || '',
            role: row.role || 'Enseignant(e) Maternelle',
            phone: row.phone || '',
            email: row.email || '',
            hire_date: row.hire_date || new Date().toISOString().split('T')[0],
            salary: parseFloat(row.salary) || 0,
            status: (row.status === 'actif' || row.status === 'inactif') ? row.status : 'actif',
          })) as Omit<Teacher, 'id' | 'created_at' | 'updated_at'>[];

          resolve(teachers);
        } catch (error) {
          reject(new Error('Erreur lors de la lecture du fichier CSV'));
        }
      };

      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'));
      };

      reader.readAsText(file, 'UTF-8');
    });
  }

  /**
   * Importer les employés depuis un fichier CSV
   */
  async importEmployees(file: File): Promise<Omit<Employee, 'id' | 'created_at' | 'updated_at'>[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const data = this.parseCSV(text);
          
          const employees = data.map(row => ({
            first_name: row.first_name || '',
            last_name: row.last_name || '',
            role: row.role || 'Secrétaire',
            phone: row.phone || '',
            hire_date: row.hire_date || new Date().toISOString().split('T')[0],
            salary: parseFloat(row.salary) || 0,
            status: (row.status === 'actif' || row.status === 'inactif') ? row.status : 'actif',
          })) as Omit<Employee, 'id' | 'created_at' | 'updated_at'>[];

          resolve(employees);
        } catch (error) {
          reject(new Error('Erreur lors de la lecture du fichier CSV'));
        }
      };

      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'));
      };

      reader.readAsText(file, 'UTF-8');
    });
  }

  /**
   * Créer un template CSV pour les professeurs
   */
  downloadTeachersTemplate(): void {
    const template = [
      ['first_name', 'last_name', 'role', 'phone', 'email', 'hire_date', 'salary', 'status'],
      ['Jean', 'Dupont', 'Enseignant(e) Maternelle', '+509 1234 5678', 'jean.dupont@example.com', '2024-01-15', '25000', 'actif'],
      ['Marie', 'Pierre', 'Enseignant(e) Fondamental', '+509 8765 4321', 'marie.pierre@example.com', '2024-02-01', '28000', 'actif'],
    ];

    const csv = template.map(row => row.join(',')).join('\n');
    this.downloadCSV(csv, 'template-professeurs.csv');
  }

  /**
   * Créer un template CSV pour les employés
   */
  downloadEmployeesTemplate(): void {
    const template = [
      ['first_name', 'last_name', 'role', 'phone', 'hire_date', 'salary', 'status'],
      ['Paul', 'Martin', 'Secrétaire', '+509 1111 2222', '2024-01-15', '20000', 'actif'],
      ['Sophie', 'Laurent', 'Gardien/Gardienne', '+509 3333 4444', '2024-02-01', '15000', 'actif'],
    ];

    const csv = template.map(row => row.join(',')).join('\n');
    this.downloadCSV(csv, 'template-employes.csv');
  }

  /**
   * Exporter les élèves en CSV
   */
  exportStudents(students: any[]): void {
    const headers = [
      'id',
      'nisu_code',
      'first_name',
      'last_name',
      'date_of_birth',
      'gender',
      'class',
      'father_name',
      'mother_name',
      'guardian_phone',
      'enrollment_date',
      'status',
      'created_at'
    ];

    const csv = this.arrayToCSV(students, headers);
    const timestamp = new Date().toISOString().split('T')[0];
    this.downloadCSV(csv, `eleves-${timestamp}.csv`);
  }

  /**
   * Importer les élèves depuis un fichier CSV
   */
  async importStudents(file: File): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const data = this.parseCSV(text);
          
          const students = data.map(row => ({
            nisu_code: row.nisu_code || '',
            first_name: row.first_name || '',
            last_name: row.last_name || '',
            date_of_birth: row.date_of_birth || '',
            gender: (row.gender === 'garçon' || row.gender === 'fille') ? row.gender : 'garçon',
            class: row.class || 'PS',
            father_name: row.father_name || '',
            mother_name: row.mother_name || '',
            guardian_phone: row.guardian_phone || '',
            enrollment_date: row.enrollment_date || new Date().toISOString().split('T')[0],
            status: (row.status === 'actif' || row.status === 'inactif') ? row.status : 'actif',
          }));

          resolve(students);
        } catch (error) {
          reject(new Error('Erreur lors de la lecture du fichier CSV'));
        }
      };

      reader.onerror = () => {
        reject(new Error('Erreur lors de la lecture du fichier'));
      };

      reader.readAsText(file, 'UTF-8');
    });
  }

  /**
   * Créer un template CSV pour les élèves
   */
  downloadStudentsTemplate(): void {
    const template = [
      ['nisu_code', 'first_name', 'last_name', 'date_of_birth', 'gender', 'class', 'father_name', 'mother_name', 'guardian_phone', 'enrollment_date', 'status'],
      ['2024001', 'Jean', 'Dupont', '2018-05-15', 'garçon', 'PS', 'Pierre Dupont', 'Marie Dupont', '+509 1234 5678', '2024-09-01', 'actif'],
      ['2024002', 'Sophie', 'Martin', '2017-08-20', 'fille', 'MS', 'Paul Martin', 'Claire Martin', '+509 8765 4321', '2024-09-01', 'actif'],
    ];

    const csv = template.map(row => row.join(',')).join('\n');
    this.downloadCSV(csv, 'template-eleves.csv');
  }
}

export const csvExportService = new CSVExportService();
