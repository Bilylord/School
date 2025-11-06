import { Student } from '@/types';

export interface SMSMessage {
  id?: number;
  recipient: string;
  recipientName: string;
  message: string;
  status: 'pending' | 'sent' | 'failed' | 'delivered';
  sentAt?: string;
  deliveredAt?: string;
  errorMessage?: string;
  created_at?: string;
}

export interface SMSTemplate {
  id: string;
  name: string;
  message: string;
  variables: string[];
}

export interface SMSStats {
  total: number;
  sent: number;
  delivered: number;
  failed: number;
  pending: number;
}

class SMSService {
  private readonly STORAGE_KEY = 'oisillons_sms_history';
  private readonly TEMPLATES_KEY = 'oisillons_sms_templates';

  // Templates prédéfinis
  private defaultTemplates: SMSTemplate[] = [
    {
      id: 'absence',
      name: 'Notification d\'absence',
      message: 'Bonjour {parent_name}, votre enfant {student_name} est absent aujourd\'hui. Merci de nous contacter.',
      variables: ['parent_name', 'student_name'],
    },
    {
      id: 'payment_reminder',
      name: 'Rappel de paiement',
      message: 'Bonjour {parent_name}, nous vous rappelons que le paiement de {amount} FC pour {student_name} est en attente.',
      variables: ['parent_name', 'student_name', 'amount'],
    },
    {
      id: 'meeting',
      name: 'Convocation réunion',
      message: 'Bonjour {parent_name}, vous êtes convoqué(e) à une réunion le {date} à {time} concernant {student_name}.',
      variables: ['parent_name', 'student_name', 'date', 'time'],
    },
    {
      id: 'exam_results',
      name: 'Résultats d\'examen',
      message: 'Bonjour {parent_name}, les résultats de {student_name} sont disponibles. Moyenne: {average}/20.',
      variables: ['parent_name', 'student_name', 'average'],
    },
    {
      id: 'event',
      name: 'Événement scolaire',
      message: 'Bonjour {parent_name}, nous organisons {event_name} le {date}. Présence de {student_name} requise.',
      variables: ['parent_name', 'student_name', 'event_name', 'date'],
    },
    {
      id: 'custom',
      name: 'Message personnalisé',
      message: '',
      variables: [],
    },
  ];

  /**
   * Obtenir l'historique des SMS
   */
  getSMSHistory(): SMSMessage[] {
    const history = localStorage.getItem(this.STORAGE_KEY);
    return history ? JSON.parse(history) : [];
  }

  /**
   * Sauvegarder l'historique
   */
  private saveSMSHistory(history: SMSMessage[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
  }

  /**
   * Obtenir les templates
   */
  getTemplates(): SMSTemplate[] {
    const custom = localStorage.getItem(this.TEMPLATES_KEY);
    const customTemplates = custom ? JSON.parse(custom) : [];
    return [...this.defaultTemplates, ...customTemplates];
  }

  /**
   * Sauvegarder un template personnalisé
   */
  saveTemplate(template: Omit<SMSTemplate, 'id'>): SMSTemplate {
    const templates = this.getTemplates();
    const newTemplate: SMSTemplate = {
      ...template,
      id: `custom_${Date.now()}`,
    };
    
    const customTemplates = templates.filter(t => t.id.startsWith('custom_'));
    customTemplates.push(newTemplate);
    
    localStorage.setItem(this.TEMPLATES_KEY, JSON.stringify(customTemplates));
    return newTemplate;
  }

  /**
   * Supprimer un template personnalisé
   */
  deleteTemplate(templateId: string): void {
    if (!templateId.startsWith('custom_')) {
      throw new Error('Impossible de supprimer un template prédéfini');
    }

    const templates = this.getTemplates();
    const customTemplates = templates.filter(
      t => t.id.startsWith('custom_') && t.id !== templateId
    );
    
    localStorage.setItem(this.TEMPLATES_KEY, JSON.stringify(customTemplates));
  }

  /**
   * Remplacer les variables dans un message
   */
  private replaceVariables(message: string, variables: Record<string, string>): string {
    let result = message;
    Object.entries(variables).forEach(([key, value]) => {
      result = result.replace(new RegExp(`{${key}}`, 'g'), value);
    });
    return result;
  }

  /**
   * Valider un numéro de téléphone
   */
  private validatePhoneNumber(phone: string): { valid: boolean; formatted: string; error?: string } {
    // Nettoyer le numéro
    const cleaned = phone.replace(/[\s\-\(\)\.]/g, '');

    // Vérifier le format
    if (!/^\+?\d{8,15}$/.test(cleaned)) {
      return {
        valid: false,
        formatted: cleaned,
        error: 'Format de téléphone invalide',
      };
    }

    // Formater pour la RDC (+243)
    let formatted = cleaned;
    if (cleaned.startsWith('0')) {
      formatted = '+243' + cleaned.substring(1);
    } else if (cleaned.startsWith('243')) {
      formatted = '+' + cleaned;
    } else if (!cleaned.startsWith('+')) {
      formatted = '+243' + cleaned;
    }

    return {
      valid: true,
      formatted,
    };
  }

  /**
   * Envoyer un SMS à un destinataire
   */
  async sendSMS(
    recipient: string,
    recipientName: string,
    message: string
  ): Promise<SMSMessage> {
    // Valider le numéro
    const validation = this.validatePhoneNumber(recipient);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Créer le message
    const smsMessage: SMSMessage = {
      id: Date.now(),
      recipient: validation.formatted,
      recipientName,
      message,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    // Sauvegarder dans l'historique
    const history = this.getSMSHistory();
    history.unshift(smsMessage);
    this.saveSMSHistory(history);

    // Simuler l'envoi (dans une vraie app, appeler une API SMS)
    try {
      await this.simulateSMSSend(smsMessage);
      
      // Mettre à jour le statut
      smsMessage.status = 'sent';
      smsMessage.sentAt = new Date().toISOString();
      
      // Simuler la livraison après 2 secondes
      setTimeout(() => {
        this.updateSMSStatus(smsMessage.id!, 'delivered');
      }, 2000);
      
      this.updateSMSInHistory(smsMessage);
      return smsMessage;
    } catch (error) {
      smsMessage.status = 'failed';
      smsMessage.errorMessage = (error as Error).message;
      this.updateSMSInHistory(smsMessage);
      throw error;
    }
  }

  /**
   * Simuler l'envoi d'un SMS (à remplacer par une vraie API)
   */
  private async simulateSMSSend(message: SMSMessage): Promise<void> {
    // Simuler un délai réseau
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simuler un échec aléatoire (5% de chance)
    if (Math.random() < 0.05) {
      throw new Error('Échec de l\'envoi du SMS');
    }

    console.log('SMS envoyé:', message);
  }

  /**
   * Mettre à jour le statut d'un SMS
   */
  private updateSMSStatus(id: number, status: SMSMessage['status']): void {
    const history = this.getSMSHistory();
    const sms = history.find(s => s.id === id);
    
    if (sms) {
      sms.status = status;
      if (status === 'delivered') {
        sms.deliveredAt = new Date().toISOString();
      }
      this.saveSMSHistory(history);
    }
  }

  /**
   * Mettre à jour un SMS dans l'historique
   */
  private updateSMSInHistory(sms: SMSMessage): void {
    const history = this.getSMSHistory();
    const index = history.findIndex(s => s.id === sms.id);
    
    if (index >= 0) {
      history[index] = sms;
      this.saveSMSHistory(history);
    }
  }

  /**
   * Envoyer un SMS depuis un template
   */
  async sendSMSFromTemplate(
    templateId: string,
    recipient: string,
    recipientName: string,
    variables: Record<string, string>
  ): Promise<SMSMessage> {
    const templates = this.getTemplates();
    const template = templates.find(t => t.id === templateId);

    if (!template) {
      throw new Error('Template non trouvé');
    }

    const message = this.replaceVariables(template.message, variables);
    return this.sendSMS(recipient, recipientName, message);
  }

  /**
   * Envoyer un SMS à tous les parents d'une classe
   */
  async sendSMSToClass(
    students: Student[],
    message: string
  ): Promise<{ sent: SMSMessage[]; failed: Array<{ student: Student; error: string }> }> {
    const sent: SMSMessage[] = [];
    const failed: Array<{ student: Student; error: string }> = [];

    for (const student of students) {
      if (!student.guardian_phone) {
        failed.push({
          student,
          error: 'Numéro de téléphone manquant',
        });
        continue;
      }

      try {
        const parentName = student.father_name || student.mother_name || 'Parent';
        const personalizedMessage = message
          .replace(/{student_name}/g, `${student.first_name} ${student.last_name}`)
          .replace(/{parent_name}/g, parentName);

        const sms = await this.sendSMS(
          student.guardian_phone,
          parentName,
          personalizedMessage
        );
        sent.push(sms);

        // Attendre un peu entre chaque envoi pour ne pas surcharger
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        failed.push({
          student,
          error: (error as Error).message,
        });
      }
    }

    return { sent, failed };
  }

  /**
   * Envoyer un SMS à plusieurs destinataires
   */
  async sendBulkSMS(
    recipients: Array<{ phone: string; name: string; variables?: Record<string, string> }>,
    messageTemplate: string
  ): Promise<{ sent: SMSMessage[]; failed: Array<{ recipient: any; error: string }> }> {
    const sent: SMSMessage[] = [];
    const failed: Array<{ recipient: any; error: string }> = [];

    for (const recipient of recipients) {
      try {
        const message = recipient.variables
          ? this.replaceVariables(messageTemplate, recipient.variables)
          : messageTemplate;

        const sms = await this.sendSMS(recipient.phone, recipient.name, message);
        sent.push(sms);

        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        failed.push({
          recipient,
          error: (error as Error).message,
        });
      }
    }

    return { sent, failed };
  }

  /**
   * Obtenir les statistiques SMS
   */
  getStats(): SMSStats {
    const history = this.getSMSHistory();

    return {
      total: history.length,
      sent: history.filter(s => s.status === 'sent' || s.status === 'delivered').length,
      delivered: history.filter(s => s.status === 'delivered').length,
      failed: history.filter(s => s.status === 'failed').length,
      pending: history.filter(s => s.status === 'pending').length,
    };
  }

  /**
   * Obtenir l'historique filtré
   */
  getFilteredHistory(
    filters: {
      status?: SMSMessage['status'];
      recipient?: string;
      dateFrom?: string;
      dateTo?: string;
    }
  ): SMSMessage[] {
    let history = this.getSMSHistory();

    if (filters.status) {
      history = history.filter(s => s.status === filters.status);
    }

    if (filters.recipient) {
      const query = filters.recipient.toLowerCase();
      history = history.filter(
        s =>
          s.recipient.toLowerCase().includes(query) ||
          s.recipientName.toLowerCase().includes(query)
      );
    }

    if (filters.dateFrom) {
      history = history.filter(s => s.created_at! >= filters.dateFrom!);
    }

    if (filters.dateTo) {
      history = history.filter(s => s.created_at! <= filters.dateTo!);
    }

    return history;
  }

  /**
   * Effacer l'historique
   */
  clearHistory(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Supprimer un SMS de l'historique
   */
  deleteSMS(id: number): void {
    const history = this.getSMSHistory();
    const filtered = history.filter(s => s.id !== id);
    this.saveSMSHistory(filtered);
  }
}

export const smsService = new SMSService();
