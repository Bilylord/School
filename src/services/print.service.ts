import { Student, Teacher, Employee } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

class PrintService {
  private createPrintWindow() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Veuillez autoriser les pop-ups pour imprimer');
      return null;
    }
    return printWindow;
  }

  private getCommonStyles() {
    return `
      <style>
        @media print {
          @page {
            margin: 2cm;
            size: A4;
          }
          body {
            margin: 0;
            padding: 0;
          }
          .no-print {
            display: none !important;
          }
          .page-break {
            page-break-after: always;
          }
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 3px solid #1DA1F2;
          padding-bottom: 20px;
        }
        
        .header h1 {
          color: #1DA1F2;
          margin: 0;
          font-size: 28px;
        }
        
        .header h2 {
          color: #666;
          margin: 10px 0 0 0;
          font-size: 18px;
          font-weight: normal;
        }
        
        .header .date {
          color: #999;
          font-size: 12px;
          margin-top: 5px;
        }
        
        .section {
          margin-bottom: 25px;
        }
        
        .section-title {
          font-size: 16px;
          font-weight: bold;
          color: #1DA1F2;
          margin-bottom: 15px;
          padding-bottom: 5px;
          border-bottom: 2px solid #e0e0e0;
        }
        
        .info-grid {
          display: grid;
          grid-template-columns: 150px 1fr;
          gap: 10px;
          margin-bottom: 10px;
        }
        
        .info-label {
          font-weight: bold;
          color: #555;
        }
        
        .info-value {
          color: #333;
        }
        
        .photo-container {
          text-align: center;
          margin: 20px 0;
        }
        
        .photo {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid #1DA1F2;
        }
        
        .footer {
          margin-top: 40px;
          text-align: center;
          color: #999;
          font-size: 11px;
          border-top: 1px solid #e0e0e0;
          padding-top: 15px;
        }
        
        .print-button {
          position: fixed;
          top: 20px;
          right: 20px;
          padding: 12px 24px;
          background: #1DA1F2;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }
        
        .print-button:hover {
          background: #1a8cd8;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
        }
        
        th, td {
          padding: 10px;
          text-align: left;
          border-bottom: 1px solid #e0e0e0;
        }
        
        th {
          background: #f5f5f5;
          font-weight: 600;
          color: #555;
        }
        
        tr:hover {
          background: #f9f9f9;
        }
      </style>
    `;
  }

  printStudentCard(student: Student) {
    const printWindow = this.createPrintWindow();
    if (!printWindow) return;

    const age = student.date_of_birth 
      ? Math.floor((new Date().getTime() - new Date(student.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
      : null;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Fiche Élève - ${student.first_name} ${student.last_name}</title>
        ${this.getCommonStyles()}
      </head>
      <body>
        <button class="print-button no-print" onclick="window.print()">🖨️ Imprimer</button>
        
        <div class="header">
          <h1>École Les Oisillons</h1>
          <h2>Fiche Élève</h2>
          <div class="date">Généré le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</div>
        </div>

        ${student.photo_url ? `
          <div class="photo-container">
            <img src="${student.photo_url}" alt="Photo" class="photo" />
          </div>
        ` : ''}

        <div class="section">
          <div class="section-title" style="color: #1DA1F2;">Informations personnelles</div>
          <div class="info-grid">
            <div class="info-label">Code NISU :</div>
            <div class="info-value">${student.nisu_code || 'N/A'}</div>
            
            <div class="info-label">Nom complet :</div>
            <div class="info-value">${student.first_name} ${student.last_name}</div>
            
            <div class="info-label">Date de naissance :</div>
            <div class="info-value">${student.date_of_birth ? format(new Date(student.date_of_birth), 'dd MMMM yyyy', { locale: fr }) : 'N/A'}${age ? ` (${age} ans)` : ''}</div>
            
            <div class="info-label">Genre :</div>
            <div class="info-value">${student.gender || 'N/A'}</div>
            
            <div class="info-label">Classe :</div>
            <div class="info-value">${student.class || 'N/A'}</div>
            
            <div class="info-label">Statut :</div>
            <div class="info-value">${student.status || 'N/A'}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title" style="color: #1DA1F2;">Parents / Tuteurs</div>
          <div class="info-grid">
            <div class="info-label">Père :</div>
            <div class="info-value">${student.father_name || 'N/A'}</div>
            
            <div class="info-label">Mère :</div>
            <div class="info-value">${student.mother_name || 'N/A'}</div>
            
            <div class="info-label">Téléphone tuteur :</div>
            <div class="info-value">${student.guardian_phone || 'N/A'}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title" style="color: #1DA1F2;">Informations de scolarité</div>
          <div class="info-grid">
            <div class="info-label">Date d'inscription :</div>
            <div class="info-value">${student.enrollment_date ? format(new Date(student.enrollment_date), 'dd MMMM yyyy', { locale: fr }) : 'N/A'}</div>
          </div>
        </div>

        <div class="footer">
          <p>École Les Oisillons - Document confidentiel</p>
          <p>Imprimé le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  }

  printTeacherCard(teacher: Teacher) {
    const printWindow = this.createPrintWindow();
    if (!printWindow) return;

    const yearsOfService = teacher.hire_date 
      ? new Date().getFullYear() - new Date(teacher.hire_date).getFullYear()
      : null;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Fiche Professeur - ${teacher.first_name} ${teacher.last_name}</title>
        ${this.getCommonStyles()}
        <style>
          .section-title { color: #FF8C00 !important; }
          .header { border-bottom-color: #FF8C00 !important; }
          .photo { border-color: #FF8C00 !important; }
        </style>
      </head>
      <body>
        <button class="print-button no-print" onclick="window.print()">🖨️ Imprimer</button>
        
        <div class="header">
          <h1>École Les Oisillons</h1>
          <h2>Fiche Professeur</h2>
          <div class="date">Généré le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</div>
        </div>

        ${teacher.photo_url ? `
          <div class="photo-container">
            <img src="${teacher.photo_url}" alt="Photo" class="photo" />
          </div>
        ` : ''}

        <div class="section">
          <div class="section-title">Informations personnelles</div>
          <div class="info-grid">
            <div class="info-label">Nom complet :</div>
            <div class="info-value">${teacher.first_name} ${teacher.last_name}</div>
            
            <div class="info-label">Rôle :</div>
            <div class="info-value">${teacher.role || 'N/A'}</div>
            
            <div class="info-label">Téléphone :</div>
            <div class="info-value">${teacher.phone || 'N/A'}</div>
            
            <div class="info-label">Email :</div>
            <div class="info-value">${teacher.email || 'N/A'}</div>
            
            <div class="info-label">Statut :</div>
            <div class="info-value">${teacher.status || 'N/A'}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Informations d'emploi</div>
          <div class="info-grid">
            <div class="info-label">Date d'embauche :</div>
            <div class="info-value">${teacher.hire_date ? format(new Date(teacher.hire_date), 'dd MMMM yyyy', { locale: fr }) : 'N/A'}</div>
            
            <div class="info-label">Années de service :</div>
            <div class="info-value">${yearsOfService !== null ? `${yearsOfService} ans` : 'N/A'}</div>
            
            <div class="info-label">Salaire mensuel :</div>
            <div class="info-value">${teacher.salary ? `${teacher.salary} HTG` : 'N/A'}</div>
          </div>
        </div>

        <div class="footer">
          <p>École Les Oisillons - Document confidentiel</p>
          <p>Imprimé le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  }

  printEmployeeCard(employee: Employee) {
    const printWindow = this.createPrintWindow();
    if (!printWindow) return;

    const yearsOfService = employee.hire_date 
      ? new Date().getFullYear() - new Date(employee.hire_date).getFullYear()
      : null;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Fiche Employé - ${employee.first_name} ${employee.last_name}</title>
        ${this.getCommonStyles()}
        <style>
          .section-title { color: #22C55E !important; }
          .header { border-bottom-color: #22C55E !important; }
          .photo { border-color: #22C55E !important; }
        </style>
      </head>
      <body>
        <button class="print-button no-print" onclick="window.print()">🖨️ Imprimer</button>
        
        <div class="header">
          <h1>École Les Oisillons</h1>
          <h2>Fiche Employé</h2>
          <div class="date">Généré le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</div>
        </div>

        ${employee.photo_url ? `
          <div class="photo-container">
            <img src="${employee.photo_url}" alt="Photo" class="photo" />
          </div>
        ` : ''}

        <div class="section">
          <div class="section-title">Informations personnelles</div>
          <div class="info-grid">
            <div class="info-label">Nom complet :</div>
            <div class="info-value">${employee.first_name} ${employee.last_name}</div>
            
            <div class="info-label">Rôle :</div>
            <div class="info-value">${employee.role || 'N/A'}</div>
            
            <div class="info-label">Téléphone :</div>
            <div class="info-value">${employee.phone || 'N/A'}</div>
            
            <div class="info-label">Statut :</div>
            <div class="info-value">${employee.status || 'N/A'}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Informations d'emploi</div>
          <div class="info-grid">
            <div class="info-label">Date d'embauche :</div>
            <div class="info-value">${employee.hire_date ? format(new Date(employee.hire_date), 'dd MMMM yyyy', { locale: fr }) : 'N/A'}</div>
            
            <div class="info-label">Années de service :</div>
            <div class="info-value">${yearsOfService !== null ? `${yearsOfService} ans` : 'N/A'}</div>
            
            <div class="info-label">Salaire mensuel :</div>
            <div class="info-value">${employee.salary ? `${employee.salary} HTG` : 'N/A'}</div>
          </div>
        </div>

        <div class="footer">
          <p>École Les Oisillons - Document confidentiel</p>
          <p>Imprimé le ${format(new Date(), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  }
}

export const printService = new PrintService();
