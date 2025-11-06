import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Student, Teacher, Employee } from '@/types';

interface PhotoBackup {
  id: number;
  type: 'student' | 'teacher' | 'employee';
  name: string;
  photo_url: string;
  photo_data?: string; // Base64 data
}

class PhotoBackupService {
  /**
   * Convertit une URL d'image en base64
   */
  private async urlToBase64(url: string): Promise<string> {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Erreur conversion URL vers base64:', error);
      throw error;
    }
  }

  /**
   * Collecte toutes les photos des entités
   */
  private async collectPhotos(
    students: Student[],
    teachers: Teacher[],
    employees: Employee[]
  ): Promise<PhotoBackup[]> {
    const photos: PhotoBackup[] = [];

    // Élèves
    for (const student of students) {
      if (student.photo_url && student.id) {
        try {
          const photo_data = await this.urlToBase64(student.photo_url);
          photos.push({
            id: student.id,
            type: 'student',
            name: `${student.first_name}_${student.last_name}`,
            photo_url: student.photo_url,
            photo_data,
          });
        } catch (error) {
          console.error(`Erreur photo élève ${student.id}:`, error);
        }
      }
    }

    // Professeurs
    for (const teacher of teachers) {
      if (teacher.photo_url && teacher.id) {
        try {
          const photo_data = await this.urlToBase64(teacher.photo_url);
          photos.push({
            id: teacher.id,
            type: 'teacher',
            name: `${teacher.first_name}_${teacher.last_name}`,
            photo_url: teacher.photo_url,
            photo_data,
          });
        } catch (error) {
          console.error(`Erreur photo professeur ${teacher.id}:`, error);
        }
      }
    }

    // Employés
    for (const employee of employees) {
      if (employee.photo_url && employee.id) {
        try {
          const photo_data = await this.urlToBase64(employee.photo_url);
          photos.push({
            id: employee.id,
            type: 'employee',
            name: `${employee.first_name}_${employee.last_name}`,
            photo_url: employee.photo_url,
            photo_data,
          });
        } catch (error) {
          console.error(`Erreur photo employé ${employee.id}:`, error);
        }
      }
    }

    return photos;
  }

  /**
   * Crée un backup de toutes les photos en ZIP
   */
  async backupPhotos(
    students: Student[],
    teachers: Teacher[],
    employees: Employee[],
    onProgress?: (current: number, total: number) => void
  ): Promise<void> {
    try {
      const photos = await this.collectPhotos(students, teachers, employees);
      
      if (photos.length === 0) {
        throw new Error('Aucune photo à sauvegarder');
      }

      const zip = new JSZip();

      // Créer des dossiers par type
      const studentsFolder = zip.folder('students');
      const teachersFolder = zip.folder('teachers');
      const employeesFolder = zip.folder('employees');

      // Ajouter les photos au ZIP
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        
        if (photo.photo_data) {
          // Extraire les données base64
          const base64Data = photo.photo_data.split(',')[1];
          
          // Déterminer l'extension
          const mimeType = photo.photo_data.split(',')[0].split(':')[1].split(';')[0];
          const extension = mimeType.split('/')[1] || 'jpg';
          
          // Nom du fichier
          const filename = `${photo.id}_${photo.name}.${extension}`;
          
          // Ajouter au bon dossier
          if (photo.type === 'student' && studentsFolder) {
            studentsFolder.file(filename, base64Data, { base64: true });
          } else if (photo.type === 'teacher' && teachersFolder) {
            teachersFolder.file(filename, base64Data, { base64: true });
          } else if (photo.type === 'employee' && employeesFolder) {
            employeesFolder.file(filename, base64Data, { base64: true });
          }
        }

        // Callback de progression
        if (onProgress) {
          onProgress(i + 1, photos.length);
        }
      }

      // Ajouter un fichier manifest avec les métadonnées
      const manifest = {
        backup_date: new Date().toISOString(),
        total_photos: photos.length,
        by_type: {
          students: photos.filter(p => p.type === 'student').length,
          teachers: photos.filter(p => p.type === 'teacher').length,
          employees: photos.filter(p => p.type === 'employee').length,
        },
        photos: photos.map(p => ({
          id: p.id,
          type: p.type,
          name: p.name,
          original_url: p.photo_url,
        })),
      };

      zip.file('manifest.json', JSON.stringify(manifest, null, 2));

      // Générer le ZIP
      const blob = await zip.generateAsync({ 
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 }
      });

      // Télécharger
      const filename = `photos_backup_${new Date().toISOString().split('T')[0]}.zip`;
      saveAs(blob, filename);

    } catch (error) {
      console.error('Erreur lors du backup des photos:', error);
      throw error;
    }
  }

  /**
   * Restaure les photos depuis un fichier ZIP
   */
  async restorePhotos(
    zipFile: File,
    onProgress?: (current: number, total: number) => void
  ): Promise<{
    restored: PhotoBackup[];
    errors: string[];
  }> {
    const restored: PhotoBackup[] = [];
    const errors: string[] = [];

    try {
      const zip = await JSZip.loadAsync(zipFile);
      
      // Lire le manifest
      const manifestFile = zip.file('manifest.json');
      if (!manifestFile) {
        throw new Error('Fichier manifest.json manquant');
      }

      const manifestText = await manifestFile.async('text');
      const manifest = JSON.parse(manifestText);

      const files = Object.keys(zip.files).filter(f => !f.endsWith('/') && f !== 'manifest.json');
      
      for (let i = 0; i < files.length; i++) {
        const filename = files[i];
        const file = zip.files[filename];

        try {
          // Lire le fichier comme base64
          const base64 = await file.async('base64');
          
          // Déterminer le type MIME
          const extension = filename.split('.').pop()?.toLowerCase();
          const mimeType = extension === 'png' ? 'image/png' : 'image/jpeg';
          
          // Créer l'URL data
          const dataUrl = `data:${mimeType};base64,${base64}`;
          
          // Extraire les infos du nom de fichier
          const parts = filename.split('/');
          const type = parts[0] as 'students' | 'teachers' | 'employees';
          const filenamePart = parts[1];
          const id = parseInt(filenamePart.split('_')[0]);
          
          restored.push({
            id,
            type: type === 'students' ? 'student' : type === 'teachers' ? 'teacher' : 'employee',
            name: filenamePart,
            photo_url: dataUrl,
            photo_data: dataUrl,
          });

        } catch (error) {
          errors.push(`Erreur restauration ${filename}: ${error}`);
        }

        if (onProgress) {
          onProgress(i + 1, files.length);
        }
      }

      return { restored, errors };

    } catch (error) {
      console.error('Erreur lors de la restauration:', error);
      throw error;
    }
  }

  /**
   * Sauvegarde une photo individuelle
   */
  async backupSinglePhoto(
    id: number,
    type: 'student' | 'teacher' | 'employee',
    name: string,
    photoUrl: string
  ): Promise<void> {
    try {
      const photo_data = await this.urlToBase64(photoUrl);
      const base64Data = photo_data.split(',')[1];
      const mimeType = photo_data.split(',')[0].split(':')[1].split(';')[0];
      const extension = mimeType.split('/')[1] || 'jpg';
      
      // Créer un blob
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      
      // Télécharger
      const filename = `${type}_${id}_${name}.${extension}`;
      saveAs(blob, filename);

    } catch (error) {
      console.error('Erreur backup photo individuelle:', error);
      throw error;
    }
  }

  /**
   * Obtient des statistiques sur les photos
   */
  getPhotoStats(
    students: Student[],
    teachers: Teacher[],
    employees: Employee[]
  ) {
    const studentsWithPhoto = students.filter(s => s.photo_url).length;
    const teachersWithPhoto = teachers.filter(t => t.photo_url).length;
    const employeesWithPhoto = employees.filter(e => e.photo_url).length;

    return {
      total: studentsWithPhoto + teachersWithPhoto + employeesWithPhoto,
      students: {
        total: students.length,
        withPhoto: studentsWithPhoto,
        percentage: students.length > 0 ? (studentsWithPhoto / students.length) * 100 : 0,
      },
      teachers: {
        total: teachers.length,
        withPhoto: teachersWithPhoto,
        percentage: teachers.length > 0 ? (teachersWithPhoto / teachers.length) * 100 : 0,
      },
      employees: {
        total: employees.length,
        withPhoto: employeesWithPhoto,
        percentage: employees.length > 0 ? (employeesWithPhoto / employees.length) * 100 : 0,
      },
    };
  }
}

export const photoBackupService = new PhotoBackupService();
