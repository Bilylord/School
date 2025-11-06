import { LoginSession, LoginHistory, User } from '@/types';

/**
 * Service de gestion des sessions et historique de connexion
 */

class SessionService {
  private readonly SESSIONS_KEY = 'oisillons_sessions';
  private readonly HISTORY_KEY = 'oisillons_login_history';
  private readonly MAX_HISTORY_ENTRIES = 1000;

  /**
   * Obtient toutes les sessions
   */
  private getAllSessions(): LoginSession[] {
    try {
      const stored = localStorage.getItem(this.SESSIONS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Erreur lecture sessions:', error);
      return [];
    }
  }

  /**
   * Sauvegarde toutes les sessions
   */
  private saveAllSessions(sessions: LoginSession[]): void {
    try {
      localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error('Erreur sauvegarde sessions:', error);
    }
  }

  /**
   * Obtient tout l'historique
   */
  private getAllHistory(): LoginHistory[] {
    try {
      const stored = localStorage.getItem(this.HISTORY_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Erreur lecture historique:', error);
      return [];
    }
  }

  /**
   * Sauvegarde tout l'historique
   */
  private saveAllHistory(history: LoginHistory[]): void {
    try {
      // Limiter le nombre d'entrées
      const limited = history.slice(-this.MAX_HISTORY_ENTRIES);
      localStorage.setItem(this.HISTORY_KEY, JSON.stringify(limited));
    } catch (error) {
      console.error('Erreur sauvegarde historique:', error);
    }
  }

  /**
   * Crée une nouvelle session
   */
  createSession(user: User): LoginSession {
    const sessions = this.getAllSessions();

    const session: LoginSession = {
      id: Date.now(),
      user_id: user.id!,
      login_time: new Date().toISOString(),
      ip_address: this.getClientIP(),
      user_agent: navigator.userAgent,
      is_active: true,
    };

    sessions.push(session);
    this.saveAllSessions(sessions);

    // Enregistrer dans l'historique
    this.addToHistory({
      user_id: user.id!,
      username: user.email,
      login_time: session.login_time,
      ip_address: session.ip_address,
      success: true,
    });

    return session;
  }

  /**
   * Termine une session
   */
  endSession(sessionId: number): void {
    const sessions = this.getAllSessions();
    const session = sessions.find(s => s.id === sessionId);

    if (session) {
      session.is_active = false;
      session.logout_time = new Date().toISOString();
      this.saveAllSessions(sessions);

      // Mettre à jour l'historique
      const history = this.getAllHistory();
      const historyEntry = history.find(
        h => h.user_id === session.user_id && h.login_time === session.login_time
      );

      if (historyEntry) {
        historyEntry.logout_time = session.logout_time;
        historyEntry.duration = this.calculateDuration(session.login_time, session.logout_time);
        this.saveAllHistory(history);
      }
    }
  }

  /**
   * Termine toutes les sessions d'un utilisateur
   */
  endAllUserSessions(userId: number): void {
    const sessions = this.getAllSessions();
    const now = new Date().toISOString();

    sessions.forEach(session => {
      if (session.user_id === userId && session.is_active) {
        session.is_active = false;
        session.logout_time = now;
      }
    });

    this.saveAllSessions(sessions);
  }

  /**
   * Obtient les sessions actives d'un utilisateur
   */
  getUserActiveSessions(userId: number): LoginSession[] {
    const sessions = this.getAllSessions();
    return sessions.filter(s => s.user_id === userId && s.is_active);
  }

  /**
   * Obtient toutes les sessions actives
   */
  getAllActiveSessions(): LoginSession[] {
    const sessions = this.getAllSessions();
    return sessions.filter(s => s.is_active);
  }

  /**
   * Ajoute une entrée à l'historique
   */
  addToHistory(entry: Omit<LoginHistory, 'id'>): void {
    const history = this.getAllHistory();

    const historyEntry: LoginHistory = {
      ...entry,
      id: Date.now(),
    };

    history.push(historyEntry);
    this.saveAllHistory(history);
  }

  /**
   * Enregistre une tentative de connexion échouée
   */
  logFailedLogin(username: string, reason: string): void {
    this.addToHistory({
      user_id: 0,
      username,
      login_time: new Date().toISOString(),
      ip_address: this.getClientIP(),
      success: false,
      failure_reason: reason,
    });
  }

  /**
   * Obtient l'historique de connexion d'un utilisateur
   */
  getUserHistory(userId: number, limit?: number): LoginHistory[] {
    const history = this.getAllHistory();
    const userHistory = history
      .filter(h => h.user_id === userId)
      .sort((a, b) => new Date(b.login_time).getTime() - new Date(a.login_time).getTime());

    return limit ? userHistory.slice(0, limit) : userHistory;
  }

  /**
   * Obtient tout l'historique de connexion
   */
  getHistory(filters?: {
    userId?: number;
    success?: boolean;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): LoginHistory[] {
    let history = this.getAllHistory();

    // Filtrer par utilisateur
    if (filters?.userId !== undefined) {
      history = history.filter(h => h.user_id === filters.userId);
    }

    // Filtrer par succès
    if (filters?.success !== undefined) {
      history = history.filter(h => h.success === filters.success);
    }

    // Filtrer par date de début
    if (filters?.startDate) {
      const startTime = filters.startDate.getTime();
      history = history.filter(h => new Date(h.login_time).getTime() >= startTime);
    }

    // Filtrer par date de fin
    if (filters?.endDate) {
      const endTime = filters.endDate.getTime();
      history = history.filter(h => new Date(h.login_time).getTime() <= endTime);
    }

    // Trier par date décroissante
    history.sort((a, b) => new Date(b.login_time).getTime() - new Date(a.login_time).getTime());

    // Limiter le nombre de résultats
    if (filters?.limit) {
      history = history.slice(0, filters.limit);
    }

    return history;
  }

  /**
   * Obtient les statistiques de connexion
   */
  getLoginStats(days: number = 30) {
    const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
    const history = this.getAllHistory().filter(
      h => new Date(h.login_time).getTime() >= cutoffTime
    );

    const successful = history.filter(h => h.success);
    const failed = history.filter(h => !h.success);

    const uniqueUsers = new Set(successful.map(h => h.user_id)).size;

    const totalDuration = successful.reduce((sum, h) => sum + (h.duration || 0), 0);
    const avgDuration = successful.length > 0 ? totalDuration / successful.length : 0;

    return {
      period: `${days} derniers jours`,
      totalLogins: history.length,
      successfulLogins: successful.length,
      failedLogins: failed.length,
      successRate: history.length > 0 ? (successful.length / history.length) * 100 : 0,
      uniqueUsers,
      averageSessionDuration: Math.round(avgDuration),
    };
  }

  /**
   * Nettoie les anciennes sessions
   */
  cleanupOldSessions(daysToKeep: number = 90): void {
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    const sessions = this.getAllSessions();
    const filtered = sessions.filter(
      s => new Date(s.login_time).getTime() > cutoffTime
    );
    this.saveAllSessions(filtered);
  }

  /**
   * Nettoie l'ancien historique
   */
  cleanupOldHistory(daysToKeep: number = 90): void {
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    const history = this.getAllHistory();
    const filtered = history.filter(
      h => new Date(h.login_time).getTime() > cutoffTime
    );
    this.saveAllHistory(filtered);
  }

  /**
   * Calcule la durée d'une session en minutes
   */
  private calculateDuration(loginTime: string, logoutTime: string): number {
    const start = new Date(loginTime).getTime();
    const end = new Date(logoutTime).getTime();
    return Math.round((end - start) / 60000); // Convertir en minutes
  }

  /**
   * Obtient l'adresse IP du client (simulée pour le navigateur)
   */
  private getClientIP(): string {
    // Dans un environnement navigateur, on ne peut pas obtenir la vraie IP
    // On retourne une valeur par défaut
    return 'localhost';
  }

  /**
   * Exporte l'historique en JSON
   */
  exportHistory(filters?: Parameters<typeof this.getHistory>[0]): string {
    const history = filters ? this.getHistory(filters) : this.getAllHistory();
    return JSON.stringify(history, null, 2);
  }

  /**
   * Exporte l'historique en CSV
   */
  exportHistoryCSV(filters?: Parameters<typeof this.getHistory>[0]): string {
    const history = filters ? this.getHistory(filters) : this.getAllHistory();

    const headers = [
      'ID',
      'Utilisateur',
      'Date de connexion',
      'Heure de connexion',
      'Date de déconnexion',
      'Heure de déconnexion',
      'Durée (min)',
      'Adresse IP',
      'Succès',
      'Raison échec',
    ];

    const rows = history.map(h => [
      h.id?.toString() || '',
      h.username,
      new Date(h.login_time).toLocaleDateString('fr-FR'),
      new Date(h.login_time).toLocaleTimeString('fr-FR'),
      h.logout_time ? new Date(h.logout_time).toLocaleDateString('fr-FR') : '',
      h.logout_time ? new Date(h.logout_time).toLocaleTimeString('fr-FR') : '',
      h.duration?.toString() || '',
      h.ip_address || '',
      h.success ? 'Oui' : 'Non',
      h.failure_reason || '',
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    return csv;
  }
}

export const sessionService = new SessionService();
