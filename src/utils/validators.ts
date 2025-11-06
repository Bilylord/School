/**
 * Valide une adresse email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Valide un numéro de téléphone haïtien
 */
export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  // Accepte les formats: 3XXX XXXX, +509 3XXX XXXX, 509 3XXX XXXX
  return /^(509)?[3-9]\d{7}$/.test(cleaned);
}

/**
 * Valide une date
 */
export function isValidDate(dateString: string): boolean {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
}

/**
 * Valide qu'un champ n'est pas vide
 */
export function isNotEmpty(value: string): boolean {
  return value.trim().length > 0;
}

/**
 * Valide qu'un nombre est positif
 */
export function isPositiveNumber(value: number): boolean {
  return !isNaN(value) && value > 0;
}

/**
 * Valide le code NISU
 * Format: 6 à 20 caractères alphanumériques (lettres et chiffres)
 * Exemple: ARIF20210703G0700001
 */
export function isValidNISU(code: string): boolean {
  const trimmed = code.trim().toUpperCase();
  return /^[A-Z0-9]{6,20}$/.test(trimmed);
}

/**
 * Valide un formulaire d'élève
 */
export function validateStudentForm(data: any): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!isNotEmpty(data.nisu_code)) {
    errors.nisu_code = 'Le code NISU est requis';
  } else if (!isValidNISU(data.nisu_code)) {
    errors.nisu_code = 'Le code NISU doit contenir entre 6 et 20 caractères alphanumériques';
  }

  if (!isNotEmpty(data.first_name)) {
    errors.first_name = 'Le prénom est requis';
  }

  if (!isNotEmpty(data.last_name)) {
    errors.last_name = 'Le nom est requis';
  }

  if (!isNotEmpty(data.date_of_birth)) {
    errors.date_of_birth = 'La date de naissance est requise';
  } else if (!isValidDate(data.date_of_birth)) {
    errors.date_of_birth = 'Date de naissance invalide';
  }

  if (!isNotEmpty(data.gender)) {
    errors.gender = 'Le genre est requis';
  }

  if (!isNotEmpty(data.class)) {
    errors.class = 'La classe est requise';
  }

  if (data.guardian_phone && !isValidPhone(data.guardian_phone)) {
    errors.guardian_phone = 'Numéro de téléphone invalide';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valide un formulaire de professeur
 */
export function validateTeacherForm(data: any): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!isNotEmpty(data.first_name)) {
    errors.first_name = 'Le prénom est requis';
  }

  if (!isNotEmpty(data.last_name)) {
    errors.last_name = 'Le nom est requis';
  }

  if (!isNotEmpty(data.role)) {
    errors.role = 'Le rôle est requis';
  }

  if (data.email && !isValidEmail(data.email)) {
    errors.email = 'Email invalide';
  }

  if (data.phone && !isValidPhone(data.phone)) {
    errors.phone = 'Numéro de téléphone invalide';
  }

  if (!data.salary || !isPositiveNumber(data.salary)) {
    errors.salary = 'Le salaire doit être un nombre positif';
  }

  if (!isNotEmpty(data.hire_date)) {
    errors.hire_date = "La date d'embauche est requise";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valide un formulaire d'employé
 */
export function validateEmployeeForm(data: any): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!isNotEmpty(data.first_name)) {
    errors.first_name = 'Le prénom est requis';
  }

  if (!isNotEmpty(data.last_name)) {
    errors.last_name = 'Le nom est requis';
  }

  if (!isNotEmpty(data.role)) {
    errors.role = 'Le rôle est requis';
  }

  if (data.phone && !isValidPhone(data.phone)) {
    errors.phone = 'Numéro de téléphone invalide';
  }

  if (!data.salary || !isPositiveNumber(data.salary)) {
    errors.salary = 'Le salaire doit être un nombre positif';
  }

  if (!isNotEmpty(data.hire_date)) {
    errors.hire_date = "La date d'embauche est requise";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
