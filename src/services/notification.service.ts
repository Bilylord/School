import { Notification } from '@/types';

class NotificationService {
  private STORAGE_KEY = 'oisillons_notifications';

  // Récupérer toutes les notifications
  getAll(): Notification[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Erreur lors du chargement des notifications:', error);
      return [];
    }
  }

  // Ajouter une nouvelle notification
  add(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): Notification {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      read: false,
    };

    const notifications = this.getAll();
    notifications.unshift(newNotification); // Ajouter au début
    this.save(notifications);

    return newNotification;
  }

  // Marquer comme lu
  markAsRead(id: string): void {
    const notifications = this.getAll();
    const updated = notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    this.save(updated);
  }

  // Marquer toutes comme lues
  markAllAsRead(): void {
    const notifications = this.getAll();
    const updated = notifications.map(n => ({ ...n, read: true }));
    this.save(updated);
  }

  // Supprimer une notification
  delete(id: string): void {
    const notifications = this.getAll();
    const filtered = notifications.filter(n => n.id !== id);
    this.save(filtered);
  }

  // Supprimer toutes les notifications
  clearAll(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  // Obtenir le nombre de notifications non lues
  getUnreadCount(): number {
    return this.getAll().filter(n => !n.read).length;
  }

  // Sauvegarder les notifications
  private save(notifications: Notification[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(notifications));
    // Déclencher un événement pour mettre à jour les autres composants
    window.dispatchEvent(new Event('storage'));
  }

  // Créer des notifications de test (pour développement)
  createTestNotifications(): void {
    const testNotifications: Omit<Notification, 'id' | 'timestamp' | 'read'>[] = [
      {
        type: 'payment',
        title: 'Paiement en retard',
        message: 'L\'élève Jean Dupont a un paiement en retard de 5 jours.',
        icon: '💰',
      },
      {
        type: 'academic',
        title: 'Absence répétée',
        message: 'Marie Martin a été absente 3 fois cette semaine.',
        icon: '📚',
      },
      {
        type: 'birthday',
        title: 'Anniversaire demain',
        message: 'Pierre Durand fête son anniversaire demain.',
        icon: '🎂',
      },
      {
        type: 'system',
        title: 'Capacité classe atteinte',
        message: 'La classe MS-A a atteint 95% de sa capacité.',
        icon: '⚠️',
      },
      {
        type: 'info',
        title: 'Nouveau professeur',
        message: 'Sophie Bernard a été ajoutée comme professeur de mathématiques.',
        icon: '👨‍🏫',
      },
    ];

    testNotifications.forEach(notif => this.add(notif));
  }
}

export const notificationService = new NotificationService();
