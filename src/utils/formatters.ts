import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale/fr';

/**
 * Formate une date au format français
 */
export function formatDate(date: string | Date, formatStr: string = 'dd/MM/yyyy'): string {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatStr, { locale: fr });
  } catch {
    return '';
  }
}

/**
 * Formate un montant en devise
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-HT', {
    style: 'currency',
    currency: 'HTG',
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formate un numéro de téléphone
 */
export function formatPhone(phone: string): string {
  // Format: +509 3XXX XXXX
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11 && cleaned.startsWith('509')) {
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 7)} ${cleaned.slice(7)}`;
  }
  if (cleaned.length === 8) {
    return `+509 ${cleaned.slice(0, 4)} ${cleaned.slice(4)}`;
  }
  return phone;
}

/**
 * Génère un nom complet
 */
export function getFullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`;
}

/**
 * Calcule l'âge à partir de la date de naissance
 */
export function calculateAge(dateOfBirth: string): number {
  const today = new Date();
  const birthDate = parseISO(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

/**
 * Valide le format du code NISU
 */
export function validateNISU(code: string): boolean {
  // Le code NISU doit être numérique et avoir une longueur spécifique
  return /^\d{6,12}$/.test(code);
}

/**
 * Tronque un texte avec ellipse
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
