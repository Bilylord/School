import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { permissionsService } from '@/services/permissions.service';
import { UserRole } from '@/types';

/**
 * Hook pour vérifier les permissions de l'utilisateur connecté
 */
export const usePermissions = () => {
  const { currentUser } = useStore();

  const userRole = currentUser?.role as UserRole | undefined;

  const permissions = useMemo(() => {
    if (!userRole) return [];
    return permissionsService.getRolePermissions(userRole);
  }, [userRole]);

  /**
   * Vérifie si l'utilisateur a une permission spécifique
   */
  const hasPermission = (permission: string): boolean => {
    if (!userRole) return false;
    return permissionsService.hasPermission(userRole, permission);
  };

  /**
   * Vérifie si l'utilisateur a toutes les permissions spécifiées
   */
  const hasAllPermissions = (requiredPermissions: string[]): boolean => {
    if (!userRole) return false;
    return permissionsService.hasAllPermissions(userRole, requiredPermissions);
  };

  /**
   * Vérifie si l'utilisateur a au moins une des permissions spécifiées
   */
  const hasAnyPermission = (requiredPermissions: string[]): boolean => {
    if (!userRole) return false;
    return permissionsService.hasAnyPermission(userRole, requiredPermissions);
  };

  /**
   * Vérifie si l'utilisateur est admin
   */
  const isAdmin = useMemo(() => {
    return userRole === 'super_admin';
  }, [userRole]);

  /**
   * Vérifie si l'utilisateur est directeur
   */
  const isDirector = useMemo(() => {
    return userRole === 'director';
  }, [userRole]);

  /**
   * Vérifie si l'utilisateur a un rôle de gestion
   */
  const isManager = useMemo(() => {
    return userRole === 'super_admin' || userRole === 'director';
  }, [userRole]);

  return {
    permissions,
    hasPermission,
    hasAllPermissions,
    hasAnyPermission,
    isAdmin,
    isDirector,
    isManager,
    userRole,
  };
};
