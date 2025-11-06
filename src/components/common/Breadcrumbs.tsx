import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  const location = useLocation();

  // Générer automatiquement les breadcrumbs si non fournis
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const paths = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [{ label: 'Accueil', path: '/' }];

    // Mapping des routes vers des labels lisibles
    const routeLabels: Record<string, string> = {
      'students': 'Élèves',
      'teachers': 'Professeurs',
      'employees': 'Employés',
      'payments': 'Paiements',
      'student-payments': 'Paiements Élèves',
      'reports': 'Rapports',
      'settings': 'Paramètres',
    };

    let currentPath = '';
    paths.forEach((path, index) => {
      currentPath += `/${path}`;
      
      // Si c'est un ID numérique, on l'ignore dans le breadcrumb
      if (!isNaN(Number(path))) {
        breadcrumbs.push({
          label: 'Détails',
          path: undefined, // Pas de lien pour la page actuelle
        });
      } else {
        const label = routeLabels[path] || path.charAt(0).toUpperCase() + path.slice(1);
        breadcrumbs.push({
          label,
          path: index === paths.length - 1 ? undefined : currentPath,
        });
      }
    });

    return breadcrumbs;
  };

  const breadcrumbItems = items || generateBreadcrumbs();

  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-4">
      {breadcrumbItems.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <ChevronRight size={16} className="text-gray-400" />
          )}
          {item.path ? (
            <Link
              to={item.path}
              className="flex items-center gap-1 hover:text-primary transition-colors"
            >
              {index === 0 && <Home size={16} />}
              <span>{item.label}</span>
            </Link>
          ) : (
            <span className="flex items-center gap-1 text-gray-900 font-medium">
              {index === 0 && <Home size={16} />}
              <span>{item.label}</span>
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
