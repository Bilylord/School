import ExcelJS from 'exceljs';
import { Teacher, Employee, Student } from '@/types';

/**
 * Service pour l'export et l'import Excel de professeurs, employés et élèves
 * Utilise ExcelJS au lieu de xlsx pour éviter les vulnérabilités de sécurité
 */

export class ExcelExportService {
  /**
   * Télécharger un fichier Excel
   */
  private async downloadExcel(workbook: ExcelJS.Workbook, filename: string): Promise<void> {
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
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
   * Exporter les professeurs en Excel
   */
  async exportTeachers(teachers: Teacher[]): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Professeurs');

    // Définir les colonnes
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Prénom', key: 'first_name', width: 15 },
      { header: 'Nom', key: 'last_name', width: 15 },
      { header: 'Rôle', key: 'role', width: 25 },
      { header: 'Téléphone', key: 'phone', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Date d\'embauche', key: 'hire_date', width: 15 },
      { header: 'Salaire', key: 'salary', width: 12 },
      { header: 'Statut', key: 'status', width: 10 },
      { header: 'Date de création', key: 'created_at', width: 20 },
    ];

    // Ajouter les données
    teachers.forEach(t => {
      worksheet.addRow({
        id: t.id,
        first_name: t.first_name,
        last_name: t.last_name,
        role: t.role,
        phone: t.phone || '',
        email: t.email || '',
        hire_date: t.hire_date,
        salary: t.salary,
        status: t.status,
        created_at: t.created_at
      });
    });

    // Styliser l'en-tête
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    const timestamp = new Date().toISOString().split('T')[0];
    await this.downloadExcel(workbook, `professeurs-${timestamp}.xlsx`);
  }

  /**
   * Exporter les employés en Excel
   */
  async exportEmployees(employees: Employee[]): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Employés');

    worksheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Prénom', key: 'first_name', width: 15 },
      { header: 'Nom', key: 'last_name', width: 15 },
      { header: 'Rôle', key: 'role', width: 25 },
      { header: 'Téléphone', key: 'phone', width: 15 },
      { header: 'Date d\'embauche', key: 'hire_date', width: 15 },
      { header: 'Salaire', key: 'salary', width: 12 },
      { header: 'Statut', key: 'status', width: 10 },
      { header: 'Date de création', key: 'created_at', width: 20 },
    ];

    employees.forEach(e => {
      worksheet.addRow({
        id: e.id,
        first_name: e.first_name,
        last_name: e.last_name,
        role: e.role,
        phone: e.phone || '',
        hire_date: e.hire_date,
        salary: e.salary,
        status: e.status,
        created_at: e.created_at
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    const timestamp = new Date().toISOString().split('T')[0];
    await this.downloadExcel(workbook, `employes-${timestamp}.xlsx`);
  }

  /**
   * Exporter les élèves en Excel
   */
  async exportStudents(students: Student[]): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Élèves');

    worksheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Code NISU', key: 'nisu_code', width: 12 },
      { header: 'Prénom', key: 'first_name', width: 15 },
      { header: 'Nom', key: 'last_name', width: 15 },
      { header: 'Date de naissance', key: 'date_of_birth', width: 15 },
      { header: 'Genre', key: 'gender', width: 10 },
      { header: 'Classe', key: 'class', width: 10 },
      { header: 'Nom du père', key: 'father_name', width: 20 },
      { header: 'Nom de la mère', key: 'mother_name', width: 20 },
      { header: 'Téléphone tuteur', key: 'guardian_phone', width: 15 },
      { header: 'Date d\'inscription', key: 'enrollment_date', width: 15 },
      { header: 'Statut', key: 'status', width: 10 },
      { header: 'Date de création', key: 'created_at', width: 20 },
    ];

    students.forEach(s => {
      worksheet.addRow({
        id: s.id,
        nisu_code: s.nisu_code,
        first_name: s.first_name,
        last_name: s.last_name,
        date_of_birth: s.date_of_birth,
        gender: s.gender,
        class: s.class,
        father_name: s.father_name || '',
        mother_name: s.mother_name || '',
        guardian_phone: s.guardian_phone || '',
        enrollment_date: s.enrollment_date,
        status: s.status,
        created_at: s.created_at
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    const timestamp = new Date().toISOString().split('T')[0];
    await this.downloadExcel(workbook, `eleves-${timestamp}.xlsx`);
  }

  /**
   * Importer les professeurs depuis un fichier Excel
   */
  async importTeachers(file: File): Promise<Omit<Teacher, 'id' | 'created_at' | 'updated_at'>[]> {
    const buffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

    const worksheet = workbook.worksheets[0];
    const teachers: Omit<Teacher, 'id' | 'created_at' | 'updated_at'>[] = [];

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header

      const rowData = row.values as any[];
      teachers.push({
        first_name: rowData[2] || '',
        last_name: rowData[3] || '',
        role: rowData[4] || 'Enseignant(e) Maternelle',
        phone: rowData[5] || '',
        email: rowData[6] || '',
        hire_date: rowData[7] || new Date().toISOString().split('T')[0],
        salary: parseFloat(rowData[8]) || 0,
        status: (rowData[9] === 'actif' || rowData[9] === 'inactif') ? rowData[9] : 'actif',
      });
    });

    return teachers;
  }

  /**
   * Importer les employés depuis un fichier Excel
   */
  async importEmployees(file: File): Promise<Omit<Employee, 'id' | 'created_at' | 'updated_at'>[]> {
    const buffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

    const worksheet = workbook.worksheets[0];
    const employees: Omit<Employee, 'id' | 'created_at' | 'updated_at'>[] = [];

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header

      const rowData = row.values as any[];
      employees.push({
        first_name: rowData[2] || '',
        last_name: rowData[3] || '',
        role: rowData[4] || 'Secrétaire',
        phone: rowData[5] || '',
        hire_date: rowData[6] || new Date().toISOString().split('T')[0],
        salary: parseFloat(rowData[7]) || 0,
        status: (rowData[8] === 'actif' || rowData[8] === 'inactif') ? rowData[8] : 'actif',
      });
    });

    return employees;
  }

  /**
   * Importer les élèves depuis un fichier Excel
   */
  async importStudents(file: File): Promise<Omit<Student, 'id' | 'created_at' | 'updated_at'>[]> {
    const buffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);

    const worksheet = workbook.worksheets[0];
    const students: Omit<Student, 'id' | 'created_at' | 'updated_at'>[] = [];

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header

      const rowData = row.values as any[];
      students.push({
        nisu_code: rowData[2] || '',
        first_name: rowData[3] || '',
        last_name: rowData[4] || '',
        date_of_birth: rowData[5] || '',
        gender: (rowData[6] === 'garçon' || rowData[6] === 'fille') ? rowData[6] : 'garçon',
        class: rowData[7] || 'PS',
        father_name: rowData[8] || '',
        mother_name: rowData[9] || '',
        guardian_phone: rowData[10] || '',
        enrollment_date: rowData[11] || new Date().toISOString().split('T')[0],
        status: (rowData[12] === 'actif' || rowData[12] === 'inactif') ? rowData[12] : 'actif',
      });
    });

    return students;
  }

  /**
   * Créer un template Excel pour les professeurs
   */
  async downloadTeachersTemplate(): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Professeurs');

    worksheet.columns = [
      { header: 'Prénom', key: 'first_name', width: 15 },
      { header: 'Nom', key: 'last_name', width: 15 },
      { header: 'Rôle', key: 'role', width: 25 },
      { header: 'Téléphone', key: 'phone', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Date d\'embauche', key: 'hire_date', width: 15 },
      { header: 'Salaire', key: 'salary', width: 12 },
      { header: 'Statut', key: 'status', width: 10 },
    ];

    worksheet.addRow({
      first_name: 'Jean',
      last_name: 'Dupont',
      role: 'Enseignant(e) Maternelle',
      phone: '+509 1234 5678',
      email: 'jean.dupont@example.com',
      hire_date: '2024-01-15',
      salary: 25000,
      status: 'actif'
    });

    worksheet.addRow({
      first_name: 'Marie',
      last_name: 'Pierre',
      role: 'Enseignant(e) Fondamental',
      phone: '+509 8765 4321',
      email: 'marie.pierre@example.com',
      hire_date: '2024-02-01',
      salary: 28000,
      status: 'actif'
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    await this.downloadExcel(workbook, 'template-professeurs.xlsx');
  }

  /**
   * Créer un template Excel pour les employés
   */
  async downloadEmployeesTemplate(): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Employés');

    worksheet.columns = [
      { header: 'Prénom', key: 'first_name', width: 15 },
      { header: 'Nom', key: 'last_name', width: 15 },
      { header: 'Rôle', key: 'role', width: 25 },
      { header: 'Téléphone', key: 'phone', width: 15 },
      { header: 'Date d\'embauche', key: 'hire_date', width: 15 },
      { header: 'Salaire', key: 'salary', width: 12 },
      { header: 'Statut', key: 'status', width: 10 },
    ];

    worksheet.addRow({
      first_name: 'Paul',
      last_name: 'Martin',
      role: 'Secrétaire',
      phone: '+509 1111 2222',
      hire_date: '2024-01-15',
      salary: 20000,
      status: 'actif'
    });

    worksheet.addRow({
      first_name: 'Sophie',
      last_name: 'Laurent',
      role: 'Gardien/Gardienne',
      phone: '+509 3333 4444',
      hire_date: '2024-02-01',
      salary: 15000,
      status: 'actif'
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    await this.downloadExcel(workbook, 'template-employes.xlsx');
  }

  /**
   * Créer un template Excel pour les élèves
   */
  async downloadStudentsTemplate(): Promise<void> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Élèves');

    worksheet.columns = [
      { header: 'Code NISU', key: 'nisu_code', width: 12 },
      { header: 'Prénom', key: 'first_name', width: 15 },
      { header: 'Nom', key: 'last_name', width: 15 },
      { header: 'Date de naissance', key: 'date_of_birth', width: 15 },
      { header: 'Genre', key: 'gender', width: 10 },
      { header: 'Classe', key: 'class', width: 10 },
      { header: 'Nom du père', key: 'father_name', width: 20 },
      { header: 'Nom de la mère', key: 'mother_name', width: 20 },
      { header: 'Téléphone tuteur', key: 'guardian_phone', width: 15 },
      { header: 'Date d\'inscription', key: 'enrollment_date', width: 15 },
      { header: 'Statut', key: 'status', width: 10 },
    ];

    worksheet.addRow({
      nisu_code: '2024001',
      first_name: 'Jean',
      last_name: 'Dupont',
      date_of_birth: '2018-05-15',
      gender: 'garçon',
      class: 'PS',
      father_name: 'Pierre Dupont',
      mother_name: 'Marie Dupont',
      guardian_phone: '+509 1234 5678',
      enrollment_date: '2024-09-01',
      status: 'actif'
    });

    worksheet.addRow({
      nisu_code: '2024002',
      first_name: 'Sophie',
      last_name: 'Martin',
      date_of_birth: '2017-08-20',
      gender: 'fille',
      class: 'MS',
      father_name: 'Paul Martin',
      mother_name: 'Claire Martin',
      guardian_phone: '+509 8765 4321',
      enrollment_date: '2024-09-01',
      status: 'actif'
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    await this.downloadExcel(workbook, 'template-eleves.xlsx');
  }
}

export const excelExportService = new ExcelExportService();
