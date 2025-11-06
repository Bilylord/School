import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, GraduationCap, Briefcase, DollarSign, CreditCard, Settings, ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useStore } from '@/store/useStore';
import { authService } from '@/services/auth.service';
import { localStorageService } from '@/services/localStorage.service';
import { SchoolInfo } from '@/types';

const menuItems = [
  { icon: Home, label: 'Tableau de bord', path: '/' },
  { icon: GraduationCap, label: 'Élèves', path: '/students' },
  { icon: Users, label: 'Professeurs', path: '/teachers' },
  { icon: Briefcase, label: 'Employés', path: '/employees' },
  { icon: DollarSign, label: 'Paiements Staff', path: '/payments' },
  { icon: CreditCard, label: 'Paiements Élèves', path: '/student-payments' },
  { icon: Settings, label: 'Paramètres', path: '/settings' },
];

export const Sidebar: React.FC = () => {
  const { sidebarCollapsed, toggleSidebar } = useStore();
  const currentUser = authService.getCurrentUser();
  const isAuthConfigured = authService.isAuthConfigured();
  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo | null>(null);

  useEffect(() => {
    const info = localStorageService.getSchoolInfo();
    setSchoolInfo(info);
  }, []);

  const handleLogout = () => {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
      authService.logout();
      window.location.href = '/login';
    }
  };

  return (
    <aside
      className={cn(
        'bg-secondary text-white h-screen sticky top-0 transition-all duration-300 flex flex-col',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="p-6 border-b border-secondary-700">
        <div className="flex items-center justify-between">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-3">
              {schoolInfo?.logo_path && (
                <img 
                  src={schoolInfo.logo_path} 
                  alt="Logo"
                  className="w-10 h-10 object-contain bg-white rounded-lg p-1"
                />
              )}
              <div>
                <h1 className="text-xl font-bold text-primary">
                  {schoolInfo?.name || 'Oisillons Bleu'}
                </h1>
                <p className="text-xs text-gray-300 mt-1">Gestion Scolaire</p>
              </div>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="w-full flex justify-center">
              {schoolInfo?.logo_path ? (
                <img 
                  src={schoolInfo.logo_path} 
                  alt="Logo"
                  className="w-10 h-10 object-contain bg-white rounded-lg p-1"
                />
              ) : (
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">
                    {schoolInfo?.name ? schoolInfo.name.substring(0, 2).toUpperCase() : 'OB'}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* User Info */}
      {currentUser && !sidebarCollapsed && (
        <div className="px-4 py-3 border-b border-secondary-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-sm">
                {currentUser.first_name[0]}{currentUser.last_name[0]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {currentUser.first_name} {currentUser.last_name}
              </p>
              <p className="text-xs text-gray-300 truncate">{currentUser.email}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                      'hover:bg-secondary-700',
                      isActive && 'bg-primary text-white',
                      sidebarCollapsed && 'justify-center'
                    )
                  }
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <Icon size={20} />
                  {!sidebarCollapsed && <span className="font-medium">{item.label}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout Button (only if auth is configured) */}
      {isAuthConfigured && (
        <div className="px-4 py-3 border-t border-secondary-700">
          <button
            onClick={handleLogout}
            className={cn(
              'w-full flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-red-300 hover:text-white',
              sidebarCollapsed && 'justify-center'
            )}
            title={sidebarCollapsed ? 'Déconnexion' : undefined}
          >
            <LogOut size={20} />
            {!sidebarCollapsed && <span className="text-sm font-medium">Déconnexion</span>}
          </button>
        </div>
      )}

      {/* Toggle Button */}
      <div className="p-4 border-t border-secondary-700">
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg hover:bg-secondary-700 transition-colors"
        >
          {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          {!sidebarCollapsed && <span className="text-sm">Réduire</span>}
        </button>
      </div>
    </aside>
  );
};
