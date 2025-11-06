/**
 * Utilitaires pour le module de paiements élèves
 */

import { SchoolYearConfig, StudentPaymentStatus } from '@/types';

/**
 * Déterminer le niveau (kindergarten ou fondamental) selon la classe
 */
export function getStudentLevel(className: string): 'kindergarten' | 'fondamental' {
  const kindergartenClasses = ['PS', 'MS', 'GS'];
  return kindergartenClasses.includes(className) ? 'kindergarten' : 'fondamental';
}

/**
 * Obtenir l'année scolaire actuelle
 */
export function getCurrentSchoolYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 0-indexed
  
  // Si on est entre janvier et août, on est dans l'année scolaire précédente
  if (month >= 1 && month <= 8) {
    return `${year - 1}-${year}`;
  }
  // Si on est entre septembre et décembre, on est dans la nouvelle année scolaire
  return `${year}-${year + 1}`;
}

/**
 * Générer les options d'années scolaires
 */
export function getSchoolYearOptions(): string[] {
  const current = getCurrentSchoolYear();
  const [startYear] = current.split('-').map(Number);
  
  const years: string[] = [];
  for (let i = -2; i <= 2; i++) {
    const year = startYear + i;
    years.push(`${year}-${year + 1}`);
  }
  
  return years;
}

/**
 * Configuration par défaut pour Kindergarten
 */
export const DEFAULT_KINDERGARTEN_CONFIG: Omit<SchoolYearConfig, 'id' | 'school_year' | 'created_at'> = {
  level: 'kindergarten',
  total_amount: 30000,
  number_of_payments: 3,
  payment_1_amount: 10000,
  payment_2_amount: 10000,
  payment_3_amount: 10000,
  payment_1_period: 'Septembre - Novembre',
  payment_2_period: 'Décembre - Février',
  payment_3_period: 'Mars - Juin',
};

/**
 * Configuration par défaut pour Fondamental
 */
export const DEFAULT_FONDAMENTAL_CONFIG: Omit<SchoolYearConfig, 'id' | 'school_year' | 'created_at'> = {
  level: 'fondamental',
  total_amount: 40000,
  number_of_payments: 2,
  payment_1_amount: 20000,
  payment_2_amount: 20000,
  payment_1_period: 'Septembre - Décembre',
  payment_2_period: 'Janvier - Juin',
};

/**
 * Obtenir le label du statut de paiement
 */
export function getPaymentStatusLabel(status: StudentPaymentStatus['status']): string {
  const labels = {
    'up-to-date': 'À jour',
    'partial': 'Paiement partiel',
    'late': 'En retard',
    'none': 'Aucun paiement',
  };
  return labels[status];
}

/**
 * Obtenir la couleur du statut de paiement
 */
export function getPaymentStatusColor(status: StudentPaymentStatus['status']): string {
  const colors = {
    'up-to-date': 'green',
    'partial': 'orange',
    'late': 'red',
    'none': 'gray',
  };
  return colors[status];
}

/**
 * Calculer le statut global d'un élève
 */
export function calculateStudentStatus(
  paidAmount: number,
  totalAmount: number,
  numberOfPayments: number,
  paidPaymentsCount: number
): StudentPaymentStatus['status'] {
  if (paidAmount === 0) return 'none';
  if (paidAmount >= totalAmount && paidPaymentsCount === numberOfPayments) return 'up-to-date';
  if (paidAmount < totalAmount) return 'partial';
  return 'late';
}

/**
 * Formater le numéro de versement
 */
export function formatPaymentNumber(num: 1 | 2 | 3): string {
  const labels = {
    1: '1er',
    2: '2e',
    3: '3e',
  };
  return labels[num];
}

/**
 * Générer un numéro de reçu unique
 */
export function generateReceiptNumber(schoolYear: string, count: number): string {
  const [year] = schoolYear.split('-');
  return `R-${year}-${String(count).padStart(4, '0')}`;
}

/**
 * Obtenir le badge de classe avec couleur
 */
export function getClassBadgeColor(className: string): string {
  const level = getStudentLevel(className);
  return level === 'kindergarten' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700';
}

/**
 * Filtrer les élèves selon les critères
 */
export function filterStudents(
  students: StudentPaymentStatus[],
  filters: {
    search?: string;
    level?: 'all' | 'kindergarten' | 'fondamental';
    class?: string;
    status?: 'all' | 'up-to-date' | 'partial' | 'late' | 'none';
  }
): StudentPaymentStatus[] {
  return students.filter(studentStatus => {
    // Filtre par recherche (nom, prénom, NISU)
    if (filters.search) {
      const search = filters.search.toLowerCase();
      const fullName = `${studentStatus.student.first_name} ${studentStatus.student.last_name}`.toLowerCase();
      const nisu = studentStatus.student.nisu_code.toLowerCase();
      
      if (!fullName.includes(search) && !nisu.includes(search)) {
        return false;
      }
    }

    // Filtre par niveau
    if (filters.level && filters.level !== 'all') {
      if (studentStatus.level !== filters.level) {
        return false;
      }
    }

    // Filtre par classe
    if (filters.class && filters.class !== 'all') {
      if (studentStatus.student.class !== filters.class) {
        return false;
      }
    }

    // Filtre par statut
    if (filters.status && filters.status !== 'all') {
      if (studentStatus.status !== filters.status) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Trier les élèves
 */
export function sortStudents(
  students: StudentPaymentStatus[],
  sortBy: 'name' | 'class' | 'progress' | 'status'
): StudentPaymentStatus[] {
  return [...students].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return `${a.student.last_name} ${a.student.first_name}`.localeCompare(
          `${b.student.last_name} ${b.student.first_name}`
        );
      case 'class':
        return a.student.class.localeCompare(b.student.class);
      case 'progress':
        return b.progress - a.progress;
      case 'status':
        const statusOrder = { 'up-to-date': 0, 'partial': 1, 'late': 2, 'none': 3 };
        return statusOrder[a.status] - statusOrder[b.status];
      default:
        return 0;
    }
  });
}
