import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Student, Teacher, Employee } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

class PDFExportService {
  private addHeader(doc: jsPDF, title: string) {
    // Logo ou titre de l'école
    doc.setFontSize(20);
    doc.setTextColor(29, 161, 242); // Couleur primaire
    doc.text('École Les Oisillons', 105, 20, { align: 'center' });
    
    // Titre du document
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text(title, 105, 35, { align: 'center' });
    
    // Date de génération
    doc.setFontSize(10);
    doc.setTextColor(128, 128, 128);
    doc.text(
      `Généré le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}`,
      105,
      45,
      { align: 'center' }
    );
    
    return 55; // Position Y après le header
  }

  private addFooter(doc: jsPDF) {
    const pageCount = doc.getNumberOfPages();
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.text(
        `Page ${i} sur ${pageCount}`,
        105,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }
  }

  // Export fiche élève
  exportStudentCard(student: Student) {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Fiche Élève');

    // Section Informations personnelles
    yPos += 10;
    doc.setFontSize(14);
    doc.setTextColor(29, 161, 242);
    doc.text('Informations personnelles', 20, yPos);
    
    yPos += 10;
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    
    const personalInfo = [
      ['Code NISU', student.nisu_code || 'N/A'],
      ['Nom complet', `${student.first_name} ${student.last_name}`],
      ['Date de naissance', student.date_of_birth ? format(new Date(student.date_of_birth), 'dd MMMM yyyy', { locale: fr }) : 'N/A'],
      ['Genre', student.gender || 'N/A'],
      ['Classe', student.class || 'N/A'],
      ['Statut', student.status || 'N/A'],
    ];

    autoTable(doc, {
      startY: yPos,
      head: [],
      body: personalInfo,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 120 },
      },
    });

    yPos = (doc as any).lastAutoTable.finalY + 15;

    // Section Parents/Tuteurs
    doc.setFontSize(14);
    doc.setTextColor(29, 161, 242);
    doc.text('Parents / Tuteurs', 20, yPos);
    
    yPos += 10;
    const parentInfo = [
      ['Père', student.father_name || 'N/A'],
      ['Mère', student.mother_name || 'N/A'],
      ['Téléphone tuteur', student.guardian_phone || 'N/A'],
    ];

    autoTable(doc, {
      startY: yPos,
      head: [],
      body: parentInfo,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 120 },
      },
    });

    yPos = (doc as any).lastAutoTable.finalY + 15;

    // Section Scolarité
    doc.setFontSize(14);
    doc.setTextColor(29, 161, 242);
    doc.text('Informations de scolarité', 20, yPos);
    
    yPos += 10;
    const schoolInfo = [
      ['Date d\'inscription', student.enrollment_date ? format(new Date(student.enrollment_date), 'dd MMMM yyyy', { locale: fr }) : 'N/A'],
    ];

    autoTable(doc, {
      startY: yPos,
      head: [],
      body: schoolInfo,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 120 },
      },
    });

    this.addFooter(doc);
    doc.save(`fiche_eleve_${student.first_name}_${student.last_name}.pdf`);
  }

  // Export fiche professeur
  exportTeacherCard(teacher: Teacher) {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Fiche Professeur');

    // Section Informations personnelles
    yPos += 10;
    doc.setFontSize(14);
    doc.setTextColor(255, 140, 0); // Orange
    doc.text('Informations personnelles', 20, yPos);
    
    yPos += 10;
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    
    const personalInfo = [
      ['Nom complet', `${teacher.first_name} ${teacher.last_name}`],
      ['Rôle', teacher.role || 'N/A'],
      ['Téléphone', teacher.phone || 'N/A'],
      ['Email', teacher.email || 'N/A'],
      ['Statut', teacher.status || 'N/A'],
    ];

    autoTable(doc, {
      startY: yPos,
      head: [],
      body: personalInfo,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 120 },
      },
    });

    yPos = (doc as any).lastAutoTable.finalY + 15;

    // Section Emploi
    doc.setFontSize(14);
    doc.setTextColor(255, 140, 0);
    doc.text('Informations d\'emploi', 20, yPos);
    
    yPos += 10;
    const employmentInfo = [
      ['Date d\'embauche', teacher.hire_date ? format(new Date(teacher.hire_date), 'dd MMMM yyyy', { locale: fr }) : 'N/A'],
      ['Salaire mensuel', teacher.salary ? `${teacher.salary} HTG` : 'N/A'],
      ['Années de service', teacher.hire_date ? `${new Date().getFullYear() - new Date(teacher.hire_date).getFullYear()} ans` : 'N/A'],
    ];

    autoTable(doc, {
      startY: yPos,
      head: [],
      body: employmentInfo,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 120 },
      },
    });

    this.addFooter(doc);
    doc.save(`fiche_professeur_${teacher.first_name}_${teacher.last_name}.pdf`);
  }

  // Export fiche employé
  exportEmployeeCard(employee: Employee) {
    const doc = new jsPDF();
    let yPos = this.addHeader(doc, 'Fiche Employé');

    // Section Informations personnelles
    yPos += 10;
    doc.setFontSize(14);
    doc.setTextColor(34, 197, 94); // Vert
    doc.text('Informations personnelles', 20, yPos);
    
    yPos += 10;
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    
    const personalInfo = [
      ['Nom complet', `${employee.first_name} ${employee.last_name}`],
      ['Rôle', employee.role || 'N/A'],
      ['Téléphone', employee.phone || 'N/A'],
      ['Statut', employee.status || 'N/A'],
    ];

    autoTable(doc, {
      startY: yPos,
      head: [],
      body: personalInfo,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 120 },
      },
    });

    yPos = (doc as any).lastAutoTable.finalY + 15;

    // Section Emploi
    doc.setFontSize(14);
    doc.setTextColor(34, 197, 94);
    doc.text('Informations d\'emploi', 20, yPos);
    
    yPos += 10;
    const employmentInfo = [
      ['Date d\'embauche', employee.hire_date ? format(new Date(employee.hire_date), 'dd MMMM yyyy', { locale: fr }) : 'N/A'],
      ['Salaire mensuel', employee.salary ? `${employee.salary} HTG` : 'N/A'],
      ['Années de service', employee.hire_date ? `${new Date().getFullYear() - new Date(employee.hire_date).getFullYear()} ans` : 'N/A'],
    ];

    autoTable(doc, {
      startY: yPos,
      head: [],
      body: employmentInfo,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 120 },
      },
    });

    this.addFooter(doc);
    doc.save(`fiche_employe_${employee.first_name}_${employee.last_name}.pdf`);
  }

  // Export rapport liste élèves
  exportStudentsReport(students: Student[]) {
    const doc = new jsPDF();
    this.addHeader(doc, `Rapport des Élèves (${students.length})`);

    const tableData = students.map(student => [
      student.nisu_code || 'N/A',
      `${student.first_name} ${student.last_name}`,
      student.class || 'N/A',
      student.date_of_birth ? format(new Date(student.date_of_birth), 'dd/MM/yyyy') : 'N/A',
      student.guardian_phone || 'N/A',
      student.status || 'N/A',
    ]);

    autoTable(doc, {
      startY: 60,
      head: [['Code NISU', 'Nom complet', 'Classe', 'Date naissance', 'Téléphone', 'Statut']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [29, 161, 242], textColor: 255 },
      styles: { fontSize: 9, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 40 },
        2: { cellWidth: 25 },
        3: { cellWidth: 30 },
        4: { cellWidth: 30 },
        5: { cellWidth: 20 },
      },
    });

    this.addFooter(doc);
    doc.save(`rapport_eleves_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  }

  // Export rapport liste professeurs
  exportTeachersReport(teachers: Teacher[]) {
    const doc = new jsPDF();
    this.addHeader(doc, `Rapport des Professeurs (${teachers.length})`);

    const tableData = teachers.map(teacher => [
      `${teacher.first_name} ${teacher.last_name}`,
      teacher.role || 'N/A',
      teacher.phone || 'N/A',
      teacher.email || 'N/A',
      teacher.hire_date ? format(new Date(teacher.hire_date), 'dd/MM/yyyy') : 'N/A',
      teacher.status || 'N/A',
    ]);

    autoTable(doc, {
      startY: 60,
      head: [['Nom complet', 'Rôle', 'Téléphone', 'Email', 'Date embauche', 'Statut']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [255, 140, 0], textColor: 255 },
      styles: { fontSize: 9, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 45 },
        2: { cellWidth: 30 },
        3: { cellWidth: 40 },
        4: { cellWidth: 25 },
        5: { cellWidth: 20 },
      },
    });

    this.addFooter(doc);
    doc.save(`rapport_professeurs_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  }

  // Export rapport liste employés
  exportEmployeesReport(employees: Employee[]) {
    const doc = new jsPDF();
    this.addHeader(doc, `Rapport des Employés (${employees.length})`);

    const tableData = employees.map(employee => [
      `${employee.first_name} ${employee.last_name}`,
      employee.role || 'N/A',
      employee.phone || 'N/A',
      employee.hire_date ? format(new Date(employee.hire_date), 'dd/MM/yyyy') : 'N/A',
      employee.salary ? `${employee.salary} HTG` : 'N/A',
      employee.status || 'N/A',
    ]);

    autoTable(doc, {
      startY: 60,
      head: [['Nom complet', 'Rôle', 'Téléphone', 'Date embauche', 'Salaire', 'Statut']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [34, 197, 94], textColor: 255 },
      styles: { fontSize: 9, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 40 },
        2: { cellWidth: 30 },
        3: { cellWidth: 30 },
        4: { cellWidth: 30 },
        5: { cellWidth: 20 },
      },
    });

    this.addFooter(doc);
    doc.save(`rapport_employes_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  }
}

export const pdfExportService = new PDFExportService();
