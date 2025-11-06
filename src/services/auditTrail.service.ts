export interface AuditEntry {
  id: string;
  timestamp: number;
  userId?: string;
  userName?: string;
  entityType: 'student' | 'teacher' | 'employee' | 'payment' | 'system';
  entityId?: number;
  action: 'create' | 'update' | 'delete' | 'view' | 'export' | 'import' | 'login' | 'logout';
  details: string;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

class AuditTrailService {
  private readonly STORAGE_KEY = 'audit_trail';
  private readonly MAX_ENTRIES = 10000;

  /**
   * Génère un ID unique pour une entrée d'audit
   */
  private generateId(): string {
    return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Récupère toutes les entrées d'audit
   */
  private getAllEntries(): AuditEntry[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Erreur lecture audit trail:', error);
      return [];
    }
  }

  /**
   * Sauvegarde toutes les entrées
   */
  private saveAllEntries(entries: AuditEntry[]): void {
    try {
      // Limiter le nombre d'entrées
      const limited = entries.slice(-this.MAX_ENTRIES);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(limited));
    } catch (error) {
      console.error('Erreur sauvegarde audit trail:', error);
    }
  }

  /**
   * Enregistre une action dans l'audit trail
   */
  log(entry: Omit<AuditEntry, 'id' | 'timestamp'>): void {
    const entries = this.getAllEntries();
    
    const auditEntry: AuditEntry = {
      ...entry,
      id: this.generateId(),
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
    };

    entries.push(auditEntry);
    this.saveAllEntries(entries);
  }

  /**
   * Enregistre une création
   */
  logCreate(
    entityType: AuditEntry['entityType'],
    entityId: number,
    details: string,
    userId?: string,
    userName?: string
  ): void {
    this.log({
      userId,
      userName,
      entityType,
      entityId,
      action: 'create',
      details,
    });
  }

  /**
   * Enregistre une mise à jour avec les changements
   */
  logUpdate(
    entityType: AuditEntry['entityType'],
    entityId: number,
    details: string,
    changes: AuditEntry['changes'],
    userId?: string,
    userName?: string
  ): void {
    this.log({
      userId,
      userName,
      entityType,
      entityId,
      action: 'update',
      details,
      changes,
    });
  }

  /**
   * Enregistre une suppression
   */
  logDelete(
    entityType: AuditEntry['entityType'],
    entityId: number,
    details: string,
    userId?: string,
    userName?: string
  ): void {
    this.log({
      userId,
      userName,
      entityType,
      entityId,
      action: 'delete',
      details,
    });
  }

  /**
   * Enregistre une consultation
   */
  logView(
    entityType: AuditEntry['entityType'],
    entityId: number,
    details: string,
    userId?: string,
    userName?: string
  ): void {
    this.log({
      userId,
      userName,
      entityType,
      entityId,
      action: 'view',
      details,
    });
  }

  /**
   * Enregistre un export
   */
  logExport(
    entityType: AuditEntry['entityType'],
    details: string,
    metadata?: Record<string, any>,
    userId?: string,
    userName?: string
  ): void {
    this.log({
      userId,
      userName,
      entityType,
      action: 'export',
      details,
      metadata,
    });
  }

  /**
   * Enregistre un import
   */
  logImport(
    entityType: AuditEntry['entityType'],
    details: string,
    metadata?: Record<string, any>,
    userId?: string,
    userName?: string
  ): void {
    this.log({
      userId,
      userName,
      entityType,
      action: 'import',
      details,
      metadata,
    });
  }

  /**
   * Récupère les entrées d'audit avec filtres
   */
  getEntries(filters?: {
    entityType?: AuditEntry['entityType'];
    entityId?: number;
    action?: AuditEntry['action'];
    userId?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): AuditEntry[] {
    let entries = this.getAllEntries();

    // Filtrer par type d'entité
    if (filters?.entityType) {
      entries = entries.filter(e => e.entityType === filters.entityType);
    }

    // Filtrer par ID d'entité
    if (filters?.entityId !== undefined) {
      entries = entries.filter(e => e.entityId === filters.entityId);
    }

    // Filtrer par action
    if (filters?.action) {
      entries = entries.filter(e => e.action === filters.action);
    }

    // Filtrer par utilisateur
    if (filters?.userId) {
      entries = entries.filter(e => e.userId === filters.userId);
    }

    // Filtrer par date de début
    if (filters?.startDate) {
      const startTime = filters.startDate.getTime();
      entries = entries.filter(e => e.timestamp >= startTime);
    }

    // Filtrer par date de fin
    if (filters?.endDate) {
      const endTime = filters.endDate.getTime();
      entries = entries.filter(e => e.timestamp <= endTime);
    }

    // Trier par date décroissante
    entries.sort((a, b) => b.timestamp - a.timestamp);

    // Limiter le nombre de résultats
    if (filters?.limit) {
      entries = entries.slice(0, filters.limit);
    }

    return entries;
  }

  /**
   * Récupère l'historique d'une entité spécifique
   */
  getEntityHistory(
    entityType: AuditEntry['entityType'],
    entityId: number
  ): AuditEntry[] {
    return this.getEntries({ entityType, entityId });
  }

  /**
   * Récupère les actions récentes
   */
  getRecentActions(limit: number = 50): AuditEntry[] {
    return this.getEntries({ limit });
  }

  /**
   * Récupère les actions d'un utilisateur
   */
  getUserActions(userId: string, limit?: number): AuditEntry[] {
    return this.getEntries({ userId, limit });
  }

  /**
   * Obtient des statistiques sur l'audit trail
   */
  getStats(days: number = 30) {
    const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
    const entries = this.getAllEntries().filter(e => e.timestamp >= cutoffTime);

    const byAction = entries.reduce((acc, entry) => {
      acc[entry.action] = (acc[entry.action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byEntityType = entries.reduce((acc, entry) => {
      acc[entry.entityType] = (acc[entry.entityType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byUser = entries.reduce((acc, entry) => {
      if (entry.userId) {
        acc[entry.userId] = (acc[entry.userId] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return {
      total: entries.length,
      period: `${days} derniers jours`,
      byAction,
      byEntityType,
      byUser,
      mostActiveUser: Object.entries(byUser).sort((a, b) => b[1] - a[1])[0],
      mostCommonAction: Object.entries(byAction).sort((a, b) => b[1] - a[1])[0],
    };
  }

  /**
   * Exporte l'audit trail en JSON
   */
  exportToJson(filters?: Parameters<typeof this.getEntries>[0]): string {
    const entries = filters ? this.getEntries(filters) : this.getAllEntries();
    return JSON.stringify(entries, null, 2);
  }

  /**
   * Exporte l'audit trail en CSV
   */
  exportToCsv(filters?: Parameters<typeof this.getEntries>[0]): string {
    const entries = filters ? this.getEntries(filters) : this.getAllEntries();
    
    const headers = [
      'ID',
      'Date',
      'Heure',
      'Utilisateur',
      'Type',
      'ID Entité',
      'Action',
      'Détails',
    ];

    const rows = entries.map(entry => [
      entry.id,
      new Date(entry.timestamp).toLocaleDateString('fr-FR'),
      new Date(entry.timestamp).toLocaleTimeString('fr-FR'),
      entry.userName || entry.userId || 'N/A',
      entry.entityType,
      entry.entityId?.toString() || 'N/A',
      entry.action,
      entry.details,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    return csv;
  }

  /**
   * Nettoie les anciennes entrées
   */
  cleanup(daysToKeep: number = 90): void {
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    const entries = this.getAllEntries();
    const filtered = entries.filter(e => e.timestamp > cutoffTime);
    this.saveAllEntries(filtered);
  }

  /**
   * Vide complètement l'audit trail
   */
  clear(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}

export const auditTrailService = new AuditTrailService();
