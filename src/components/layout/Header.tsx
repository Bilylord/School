import React, { useState, useEffect } from 'react';
import { NotificationDropdown } from '@/components/common/NotificationDropdown';
import { GlobalSearch } from '@/components/common/GlobalSearch';
import { Notification } from '@/types';

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle, actions }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Charger les notifications depuis localStorage
  useEffect(() => {
    const loadNotifications = () => {
      try {
        const stored = localStorage.getItem('oisillons_notifications');
        if (stored) {
          setNotifications(JSON.parse(stored));
        }
      } catch (error) {
        console.error('Erreur lors du chargement des notifications:', error);
      }
    };

    loadNotifications();

    // Écouter les changements de notifications
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'oisillons_notifications') {
        loadNotifications();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleMarkAsRead = (id: string) => {
    const updated = notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    setNotifications(updated);
    localStorage.setItem('oisillons_notifications', JSON.stringify(updated));
  };

  const handleMarkAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem('oisillons_notifications', JSON.stringify(updated));
  };

  const handleClearAll = () => {
    setNotifications([]);
    localStorage.removeItem('oisillons_notifications');
  };

  return (
    <header className="bg-surface border-b border-gray-200 px-8 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">{title}</h1>
          {subtitle && <p className="text-sm text-text-light mt-1">{subtitle}</p>}
        </div>
        
        <div className="flex items-center gap-4">
          {actions}
          
          {/* Search */}
          <GlobalSearch />

          {/* Notifications */}
          <NotificationDropdown
            notifications={notifications}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onClearAll={handleClearAll}
          />
        </div>
      </div>
    </header>
  );
};
