import { Student, Teacher, Employee } from '@/types';

export interface Version<T> {
  id: string;
  entityId: number;
  entityType: 'student' | 'teacher' | 'employee';
  data: T;
  timestamp: number;
  userId?: string;
  action: 'create' | 'update' | 'delete';
  changes?: Partial<T>;
  previousVersion?: string;
}

class VersioningService {
  private readonly STORAGE_KEY = 'entity_versions';
  private readonly MAX_VERSIONS_PER_ENTITY = 50;

  /**
   * Génère un ID unique pour une version
   */
  private generateVersionId(): string {
    return `v_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Récupère toutes les versions depuis le localStorage
   */
  private getAllVersions(): Version<any>[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Erreur lors de la lecture des versions:', error);
      return [];
    }
  }

  /**
   * Sauvegarde toutes les versions dans le localStorage
   */
  private saveAllVersions(versions: Version<any>[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(versions));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des versions:', error);
    }
  }

  /**
   * Calcule les changements entre deux versions
   */
  private calculateChanges<T>(oldData: T, newData: T): Partial<T> {
    const changes: Partial<T> = {};
    
    for (const key in newData) {
      if (JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])) {
        changes[key] = newData[key];
      }
    }
    
    return changes;
  }

  /**
   * Crée une nouvelle version
   */
  createVersion<T extends Student | Teacher | Employee>(
    entityId: number,
    entityType: 'student' | 'teacher' | 'employee',
    data: T,
    action: 'create' | 'update' | 'delete',
    userId?: string
  ): Version<T> {
    const versions = this.getAllVersions();
    
    // Trouver la version précédente
    const previousVersions = versions.filter(
      v => v.entityId === entityId && v.entityType === entityType
    );
    const previousVersion = previousVersions.length > 0 
      ? previousVersions[previousVersions.length - 1] 
      : null;

    // Calculer les changements si c'est une mise à jour
    const changes = previousVersion && action === 'update'
      ? this.calculateChanges(previousVersion.data, data)
      : undefined;

    // Créer la nouvelle version
    const version: Version<T> = {
      id: this.generateVersionId(),
      entityId,
      entityType,
      data,
      timestamp: Date.now(),
      userId,
      action,
      changes,
      previousVersion: previousVersion?.id,
    };

    // Ajouter la version
    versions.push(version);

    // Limiter le nombre de versions par entité
    const entityVersions = versions.filter(
      v => v.entityId === entityId && v.entityType === entityType
    );
    
    if (entityVersions.length > this.MAX_VERSIONS_PER_ENTITY) {
      const toRemove = entityVersions.slice(0, entityVersions.length - this.MAX_VERSIONS_PER_ENTITY);
      const filteredVersions = versions.filter(v => !toRemove.includes(v));
      this.saveAllVersions(filteredVersions);
    } else {
      this.saveAllVersions(versions);
    }

    return version;
  }

  /**
   * Récupère toutes les versions d'une entité
   */
  getVersions(
    entityId: number,
    entityType: 'student' | 'teacher' | 'employee'
  ): Version<any>[] {
    const versions = this.getAllVersions();
    return versions
      .filter(v => v.entityId === entityId && v.entityType === entityType)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Récupère une version spécifique
   */
  getVersion(versionId: string): Version<any> | null {
    const versions = this.getAllVersions();
    return versions.find(v => v.id === versionId) || null;
  }

  /**
   * Restaure une version précédente
   */
  restoreVersion<T>(versionId: string): T | null {
    const version = this.getVersion(versionId);
    return version ? version.data : null;
  }

  /**
   * Compare deux versions
   */
  compareVersions(versionId1: string, versionId2: string): {
    added: string[];
    removed: string[];
    modified: string[];
  } {
    const v1 = this.getVersion(versionId1);
    const v2 = this.getVersion(versionId2);

    if (!v1 || !v2) {
      return { added: [], removed: [], modified: [] };
    }

    const added: string[] = [];
    const removed: string[] = [];
    const modified: string[] = [];

    const allKeys = new Set([
      ...Object.keys(v1.data),
      ...Object.keys(v2.data),
    ]);

    allKeys.forEach(key => {
      const hasInV1 = key in v1.data;
      const hasInV2 = key in v2.data;

      if (!hasInV1 && hasInV2) {
        added.push(key);
      } else if (hasInV1 && !hasInV2) {
        removed.push(key);
      } else if (JSON.stringify(v1.data[key]) !== JSON.stringify(v2.data[key])) {
        modified.push(key);
      }
    });

    return { added, removed, modified };
  }

  /**
   * Supprime toutes les versions d'une entité
   */
  deleteVersions(entityId: number, entityType: 'student' | 'teacher' | 'employee'): void {
    const versions = this.getAllVersions();
    const filtered = versions.filter(
      v => !(v.entityId === entityId && v.entityType === entityType)
    );
    this.saveAllVersions(filtered);
  }

  /**
   * Nettoie les anciennes versions (plus de 90 jours)
   */
  cleanupOldVersions(daysToKeep: number = 90): void {
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    const versions = this.getAllVersions();
    const filtered = versions.filter(v => v.timestamp > cutoffTime);
    this.saveAllVersions(filtered);
  }

  /**
   * Obtient des statistiques sur les versions
   */
  getStats() {
    const versions = this.getAllVersions();
    const byType = {
      student: versions.filter(v => v.entityType === 'student').length,
      teacher: versions.filter(v => v.entityType === 'teacher').length,
      employee: versions.filter(v => v.entityType === 'employee').length,
    };
    const byAction = {
      create: versions.filter(v => v.action === 'create').length,
      update: versions.filter(v => v.action === 'update').length,
      delete: versions.filter(v => v.action === 'delete').length,
    };

    return {
      total: versions.length,
      byType,
      byAction,
      oldestVersion: versions.length > 0 
        ? new Date(Math.min(...versions.map(v => v.timestamp)))
        : null,
      newestVersion: versions.length > 0
        ? new Date(Math.max(...versions.map(v => v.timestamp)))
        : null,
    };
  }
}

export const versioningService = new VersioningService();
