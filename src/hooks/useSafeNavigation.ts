import { useNavigate } from 'react-router-dom';
import { validationService } from '@/services/validation.service';
import { useToast } from './useToast';

export const useSafeNavigation = () => {
  const navigate = useNavigate();
  const { showError } = useToast();

  /**
   * Naviguer vers une page de détail après vérification de l'ID
   */
  const navigateToDetail = async (
    id: number | undefined,
    type: 'student' | 'teacher' | 'employee',
    path: string
  ): Promise<boolean> => {
    try {
      // Vérifier que l'ID existe
      const validation = await validationService.validateIdExists(id, type);

      if (!validation.valid) {
        showError(validation.errors[0] || 'ID invalide');
        return false;
      }

      // Naviguer si valide
      navigate(path);
      return true;
    } catch (error) {
      showError('Erreur lors de la navigation');
      console.error('Navigation error:', error);
      return false;
    }
  };

  /**
   * Naviguer vers un étudiant
   */
  const navigateToStudent = async (id: number | undefined): Promise<boolean> => {
    return navigateToDetail(id, 'student', `/students/${id}`);
  };

  /**
   * Naviguer vers un enseignant
   */
  const navigateToTeacher = async (id: number | undefined): Promise<boolean> => {
    return navigateToDetail(id, 'teacher', `/teachers/${id}`);
  };

  /**
   * Naviguer vers un employé
   */
  const navigateToEmployee = async (id: number | undefined): Promise<boolean> => {
    return navigateToDetail(id, 'employee', `/employees/${id}`);
  };

  return {
    navigateToStudent,
    navigateToTeacher,
    navigateToEmployee,
    navigateToDetail,
  };
};
