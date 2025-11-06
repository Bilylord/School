export interface PushNotification {
  id?: number;
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: any;
  timestamp?: string;
  read?: boolean;
  clicked?: boolean;
}

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

class PushNotificationService {
  private readonly STORAGE_KEY = 'oisillons_push_notifications';
  private readonly PERMISSION_KEY = 'oisillons_push_permission';

  /**
   * Vérifier si les notifications push sont supportées
   */
  isSupported(): boolean {
    return 'Notification' in window && 'serviceWorker' in navigator;
  }

  /**
   * Obtenir le statut de permission
   */
  getPermissionStatus(): NotificationPermission {
    if (!this.isSupported()) {
      return 'denied';
    }
    return Notification.permission;
  }

  /**
   * Demander la permission pour les notifications
   */
  async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported()) {
      throw new Error('Les notifications push ne sont pas supportées');
    }

    const permission = await Notification.requestPermission();
    localStorage.setItem(this.PERMISSION_KEY, permission);
    return permission;
  }

  /**
   * Envoyer une notification push
   */
  async sendNotification(notification: Omit<PushNotification, 'id' | 'timestamp'>): Promise<void> {
    if (!this.isSupported()) {
      console.warn('Notifications push non supportées');
      return;
    }

    const permission = this.getPermissionStatus();
    if (permission !== 'granted') {
      console.warn('Permission de notification non accordée');
      return;
    }

    // Créer la notification
    const pushNotif: PushNotification = {
      ...notification,
      id: Date.now(),
      timestamp: new Date().toISOString(),
      read: false,
      clicked: false,
    };

    // Sauvegarder dans l'historique
    this.saveToHistory(pushNotif);

    // Afficher la notification
    try {
      const notif = new Notification(pushNotif.title, {
        body: pushNotif.body,
        icon: pushNotif.icon || '/logo.png',
        badge: pushNotif.badge || '/badge.png',
        tag: pushNotif.tag,
        data: pushNotif.data,
        requireInteraction: false,
        silent: false,
      });

      // Gérer le clic
      notif.onclick = () => {
        this.markAsClicked(pushNotif.id!);
        window.focus();
        notif.close();
        
        // Naviguer si nécessaire
        if (pushNotif.data?.url) {
          window.location.href = pushNotif.data.url;
        }
      };

      // Fermer automatiquement après 5 secondes
      setTimeout(() => {
        notif.close();
      }, 5000);
    } catch (error) {
      console.error('Erreur lors de l\'affichage de la notification:', error);
    }
  }

  /**
   * Sauvegarder dans l'historique
   */
  private saveToHistory(notification: PushNotification): void {
    const history = this.getHistory();
    history.unshift(notification);
    
    // Garder seulement les 100 dernières
    const trimmed = history.slice(0, 100);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(trimmed));
  }

  /**
   * Obtenir l'historique des notifications
   */
  getHistory(): PushNotification[] {
    const history = localStorage.getItem(this.STORAGE_KEY);
    return history ? JSON.parse(history) : [];
  }

  /**
   * Marquer comme lue
   */
  markAsRead(id: number): void {
    const history = this.getHistory();
    const notification = history.find(n => n.id === id);
    
    if (notification) {
      notification.read = true;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
    }
  }

  /**
   * Marquer comme cliquée
   */
  markAsClicked(id: number): void {
    const history = this.getHistory();
    const notification = history.find(n => n.id === id);
    
    if (notification) {
      notification.clicked = true;
      notification.read = true;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
    }
  }

  /**
   * Marquer toutes comme lues
   */
  markAllAsRead(): void {
    const history = this.getHistory();
    history.forEach(n => n.read = true);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
  }

  /**
   * Supprimer une notification
   */
  deleteNotification(id: number): void {
    const history = this.getHistory();
    const filtered = history.filter(n => n.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
  }

  /**
   * Effacer l'historique
   */
  clearHistory(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Obtenir le nombre de notifications non lues
   */
  getUnreadCount(): number {
    const history = this.getHistory();
    return history.filter(n => !n.read).length;
  }

  /**
   * Notifications prédéfinies pour événements courants
   */
  async notifyNewStudent(studentName: string): Promise<void> {
    await this.sendNotification({
      title: 'Nouvel étudiant',
      body: `${studentName} a été ajouté avec succès`,
      icon: '/icons/student.png',
      tag: 'new-student',
      data: { type: 'student', action: 'created' },
    });
  }

  async notifyPaymentReceived(studentName: string, amount: number): Promise<void> {
    await this.sendNotification({
      title: 'Paiement reçu',
      body: `Paiement de ${amount} FC reçu pour ${studentName}`,
      icon: '/icons/payment.png',
      tag: 'payment',
      data: { type: 'payment', action: 'received' },
    });
  }

  async notifyAbsence(studentName: string): Promise<void> {
    await this.sendNotification({
      title: 'Absence signalée',
      body: `${studentName} est absent aujourd'hui`,
      icon: '/icons/absence.png',
      tag: 'absence',
      data: { type: 'absence', action: 'reported' },
    });
  }

  async notifyMeeting(title: string, date: string): Promise<void> {
    await this.sendNotification({
      title: 'Réunion programmée',
      body: `${title} le ${date}`,
      icon: '/icons/meeting.png',
      tag: 'meeting',
      data: { type: 'meeting', action: 'scheduled' },
    });
  }

  async notifyExamResults(studentName: string, average: number): Promise<void> {
    await this.sendNotification({
      title: 'Résultats disponibles',
      body: `Résultats de ${studentName}: ${average}/20`,
      icon: '/icons/exam.png',
      tag: 'exam-results',
      data: { type: 'exam', action: 'results' },
    });
  }

  /**
   * Planifier une notification
   */
  scheduleNotification(
    notification: Omit<PushNotification, 'id' | 'timestamp'>,
    delay: number
  ): number {
    const timeoutId = window.setTimeout(() => {
      this.sendNotification(notification);
    }, delay);

    return timeoutId;
  }

  /**
   * Annuler une notification planifiée
   */
  cancelScheduledNotification(timeoutId: number): void {
    clearTimeout(timeoutId);
  }

  /**
   * Envoyer une notification récurrente
   */
  scheduleRecurringNotification(
    notification: Omit<PushNotification, 'id' | 'timestamp'>,
    interval: number
  ): number {
    const intervalId = window.setInterval(() => {
      this.sendNotification(notification);
    }, interval);

    return intervalId;
  }

  /**
   * Annuler une notification récurrente
   */
  cancelRecurringNotification(intervalId: number): void {
    clearInterval(intervalId);
  }
}

export const pushNotificationService = new PushNotificationService();
