import { UserRole, Permission, RolePermissions } from '@/types';

/**
 * Service de gestion des permissions et rôles
 */

// Définition de toutes les permissions disponibles
export const ALL_PERMISSIONS: Permission[] = [
  // Élèves
  { id: 'students.view', name: 'Voir les élèves', description: 'Consulter la liste et les détails des élèves', category: 'students' },
  { id: 'students.create', name: 'Créer des élèves', description: 'Ajouter de nouveaux élèves', category: 'students' },
  { id: 'students.update', name: 'Modifier des élèves', description: 'Modifier les informations des élèves', category: 'students' },
  { id: 'students.delete', name: 'Supprimer des élèves', description: 'Supprimer des élèves', category: 'students' },
  { id: 'students.export', name: 'Exporter les élèves', description: 'Exporter les données des élèves', category: 'students' },
  
  // Professeurs
  { id: 'teachers.view', name: 'Voir les professeurs', description: 'Consulter la liste et les détails des professeurs', category: 'teachers' },
  { id: 'teachers.create', name: 'Créer des professeurs', description: 'Ajouter de nouveaux professeurs', category: 'teachers' },
  { id: 'teachers.update', name: 'Modifier des professeurs', description: 'Modifier les informations des professeurs', category: 'teachers' },
  { id: 'teachers.delete', name: 'Supprimer des professeurs', description: 'Supprimer des professeurs', category: 'teachers' },
  { id: 'teachers.export', name: 'Exporter les professeurs', description: 'Exporter les données des professeurs', category: 'teachers' },
  
  // Employés
  { id: 'employees.view', name: 'Voir les employés', description: 'Consulter la liste et les détails des employés', category: 'employees' },
  { id: 'employees.create', name: 'Créer des employés', description: 'Ajouter de nouveaux employés', category: 'employees' },
  { id: 'employees.update', name: 'Modifier des employés', description: 'Modifier les informations des employés', category: 'employees' },
  { id: 'employees.delete', name: 'Supprimer des employés', description: 'Supprimer des employés', category: 'employees' },
  { id: 'employees.export', name: 'Exporter les employés', description: 'Exporter les données des employés', category: 'employees' },
  
  // Paiements
  { id: 'payments.view', name: 'Voir les paiements', description: 'Consulter les paiements', category: 'payments' },
  { id: 'payments.create', name: 'Créer des paiements', description: 'Enregistrer des paiements', category: 'payments' },
  { id: 'payments.update', name: 'Modifier des paiements', description: 'Modifier les paiements', category: 'payments' },
  { id: 'payments.delete', name: 'Supprimer des paiements', description: 'Supprimer des paiements', category: 'payments' },
  { id: 'payments.export', name: 'Exporter les paiements', description: 'Exporter les données de paiements', category: 'payments' },
  
  // Rapports
  { id: 'reports.view', name: 'Voir les rapports', description: 'Consulter les rapports', category: 'reports' },
  { id: 'reports.generate', name: 'Générer des rapports', description: 'Créer de nouveaux rapports', category: 'reports' },
  { id: 'reports.export', name: 'Exporter les rapports', description: 'Exporter les rapports', category: 'reports' },
  
  // Paramètres
  { id: 'settings.view', name: 'Voir les paramètres', description: 'Consulter les paramètres', category: 'settings' },
  { id: 'settings.update', name: 'Modifier les paramètres', description: 'Modifier les paramètres système', category: 'settings' },
  
  // Utilisateurs
  { id: 'users.view', name: 'Voir les utilisateurs', description: 'Consulter la liste des utilisateurs', category: 'users' },
  { id: 'users.create', name: 'Créer des utilisateurs', description: 'Ajouter de nouveaux utilisateurs', category: 'users' },
  { id: 'users.update', name: 'Modifier des utilisateurs', description: 'Modifier les utilisateurs', category: 'users' },
  { id: 'users.delete', name: 'Supprimer des utilisateurs', description: 'Supprimer des utilisateurs', category: 'users' },
  { id: 'users.permissions', name: 'Gérer les permissions', description: 'Modifier les permissions des utilisateurs', category: 'users' },
];

// Permissions par défaut pour chaque rôle
export const DEFAULT_ROLE_PERMISSIONS: RolePermissions[] = [
  {
    role: 'super_admin',
    permissions: ALL_PERMISSIONS.map(p => p.id), // Toutes les permissions
  },
  {
    role: 'director',
    permissions: [
      // Élèves
      'students.view', 'students.create', 'students.update', 'students.delete', 'students.export',
      // Professeurs
      'teachers.view', 'teachers.create', 'teachers.update', 'teachers.delete', 'teachers.export',
      // Employés
      'employees.view', 'employees.create', 'employees.update', 'employees.delete', 'employees.export',
      // Paiements
      'payments.view', 'payments.create', 'payments.update', 'payments.delete', 'payments.export',
      // Rapports
      'reports.view', 'reports.generate', 'reports.export',
      // Paramètres
      'settings.view', 'settings.update',
      // Utilisateurs (limité)
      'users.view', 'users.create', 'users.update',
    ],
  },
  {
    role: 'secretary',
    permissions: [
      // Élèves
      'students.view', 'students.create', 'students.update', 'students.export',
      // Professeurs
      'teachers.view', 'teachers.export',
      // Employés
      'employees.view', 'employees.export',
      // Paiements
      'payments.view', 'payments.create', 'payments.export',
      // Rapports
      'reports.view', 'reports.export',
    ],
  },
  {
    role: 'accountant',
    permissions: [
      // Élèves (lecture seule)
      'students.view', 'students.export',
      // Professeurs (lecture seule)
      'teachers.view', 'teachers.export',
      // Employés (lecture seule)
      'employees.view', 'employees.export',
      // Paiements (complet)
      'payments.view', 'payments.create', 'payments.update', 'payments.delete', 'payments.export',
      // Rapports
      'reports.view', 'reports.generate', 'reports.export',
    ],
  },
  {
    role: 'teacher',
    permissions: [
      // Élèves (lecture seule)
      'students.view',
      // Rapports (lecture seule)
      'reports.view',
    ],
  },
];

class PermissionsService {
  /**
   * Obtient toutes les permissions disponibles
   */
  getAllPermissions(): Permission[] {
    return ALL_PERMISSIONS;
  }

  /**
   * Obtient les permissions par catégorie
   */
  getPermissionsByCategory(category: Permission['category']): Permission[] {
    return ALL_PERMISSIONS.filter(p => p.category === category);
  }

  /**
   * Obtient les permissions pour un rôle
   */
  getRolePermissions(role: UserRole): string[] {
    const rolePerms = DEFAULT_ROLE_PERMISSIONS.find(rp => rp.role === role);
    return rolePerms ? rolePerms.permissions : [];
  }

  /**
   * Vérifie si un rôle a une permission spécifique
   */
  hasPermission(role: UserRole, permission: string): boolean {
    const permissions = this.getRolePermissions(role);
    return permissions.includes(permission);
  }

  /**
   * Vérifie si un rôle a toutes les permissions spécifiées
   */
  hasAllPermissions(role: UserRole, permissions: string[]): boolean {
    const rolePermissions = this.getRolePermissions(role);
    return permissions.every(p => rolePermissions.includes(p));
  }

  /**
   * Vérifie si un rôle a au moins une des permissions spécifiées
   */
  hasAnyPermission(role: UserRole, permissions: string[]): boolean {
    const rolePermissions = this.getRolePermissions(role);
    return permissions.some(p => rolePermissions.includes(p));
  }

  /**
   * Obtient les permissions manquantes pour un rôle
   */
  getMissingPermissions(role: UserRole, requiredPermissions: string[]): string[] {
    const rolePermissions = this.getRolePermissions(role);
    return requiredPermissions.filter(p => !rolePermissions.includes(p));
  }

  /**
   * Obtient le nom d'affichage d'un rôle
   */
  getRoleDisplayName(role: UserRole): string {
    const names: Record<UserRole, string> = {
      super_admin: 'Super Administrateur',
      director: 'Directeur/Directrice',
      secretary: 'Secrétaire',
      accountant: 'Comptable',
      teacher: 'Enseignant(e)',
    };
    return names[role];
  }

  /**
   * Obtient la description d'un rôle
   */
  getRoleDescription(role: UserRole): string {
    const descriptions: Record<UserRole, string> = {
      super_admin: 'Accès complet à toutes les fonctionnalités du système',
      director: 'Gestion complète de l\'école, sauf administration système',
      secretary: 'Gestion des élèves, inscriptions et paiements',
      accountant: 'Gestion financière et comptabilité',
      teacher: 'Consultation des informations élèves',
    };
    return descriptions[role];
  }

  /**
   * Obtient tous les rôles disponibles
   */
  getAllRoles(): { role: UserRole; name: string; description: string; permissionsCount: number }[] {
    const roles: UserRole[] = ['super_admin', 'director', 'secretary', 'accountant', 'teacher'];
    return roles.map(role => ({
      role,
      name: this.getRoleDisplayName(role),
      description: this.getRoleDescription(role),
      permissionsCount: this.getRolePermissions(role).length,
    }));
  }
}

export const permissionsService = new PermissionsService();
