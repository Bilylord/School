/**
 * Utilitaires pour le module de paiements
 */

// Noms des mois en français
export const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

// Méthodes de paiement
export const PAYMENT_METHODS = [
  { value: 'especes', label: 'Espèces' },
  { value: 'virement', label: 'Virement bancaire' },
  { value: 'cheque', label: 'Chèque' },
  { value: 'mobile_money', label: 'Mobile Money (Moncash, Natcash)' },
];

/**
 * Obtenir le nom du mois
 */
export function getMonthName(month: number): string {
  return MONTH_NAMES[month - 1] || '';
}

/**
 * Formater le mois et l'année
 */
export function formatMonthYear(month: number, year: number): string {
  return `${getMonthName(month)} ${year}`;
}

/**
 * Formater un montant en gourdes (HTG)
 */
export function formatCurrencyHTG(amount: number): string {
  return new Intl.NumberFormat('fr-HT', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' HTG';
}

/**
 * Obtenir le mois et l'année actuels
 */
export function getCurrentMonthYear(): { month: number; year: number } {
  const now = new Date();
  return {
    month: now.getMonth() + 1, // JavaScript months are 0-indexed
    year: now.getFullYear(),
  };
}

/**
 * Obtenir le label de la méthode de paiement
 */
export function getPaymentMethodLabel(method?: string): string {
  const found = PAYMENT_METHODS.find(m => m.value === method);
  return found?.label || method || 'Non spécifié';
}

/**
 * Générer les options d'années (5 ans avant et après l'année actuelle)
 */
export function getYearOptions(): number[] {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let i = currentYear - 2; i <= currentYear + 3; i++) {
    years.push(i);
  }
  return years;
}

/**
 * Calculer le pourcentage de paiements effectués
 */
export function calculatePaymentPercentage(paid: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((paid / total) * 100);
}

/**
 * Obtenir la couleur de la barre de progression selon le pourcentage
 */
export function getProgressColor(percentage: number): string {
  if (percentage >= 80) return 'bg-green-500';
  if (percentage >= 50) return 'bg-orange-500';
  return 'bg-red-500';
}

/**
 * Obtenir la date d'aujourd'hui au format YYYY-MM-DD
 */
export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}
