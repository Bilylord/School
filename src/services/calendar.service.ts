import { CalendarEvent } from '@/components/common/Calendar';

export interface CalendarEventFull extends CalendarEvent {
  created_at?: string;
  updated_at?: string;
  createdBy?: string;
  attendees?: string[];
  location?: string;
  reminder?: number; // Minutes avant l'événement
  recurring?: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  recurringEndDate?: string;
}

class CalendarService {
  private readonly STORAGE_KEY = 'oisillons_calendar_events';

  /**
   * Obtenir tous les événements
   */
  getAllEvents(): CalendarEventFull[] {
    const events = localStorage.getItem(this.STORAGE_KEY);
    return events ? JSON.parse(events) : [];
  }

  /**
   * Sauvegarder les événements
   */
  private saveEvents(events: CalendarEventFull[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(events));
  }

  /**
   * Obtenir un événement par ID
   */
  getEventById(id: string | number): CalendarEventFull | null {
    const events = this.getAllEvents();
    return events.find(e => e.id === id) || null;
  }

  /**
   * Créer un événement
   */
  createEvent(event: Omit<CalendarEventFull, 'id' | 'created_at' | 'updated_at'>): CalendarEventFull {
    const events = this.getAllEvents();
    
    const newEvent: CalendarEventFull = {
      ...event,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    events.push(newEvent);
    this.saveEvents(events);

    return newEvent;
  }

  /**
   * Mettre à jour un événement
   */
  updateEvent(id: string | number, updates: Partial<CalendarEventFull>): CalendarEventFull | null {
    const events = this.getAllEvents();
    const index = events.findIndex(e => e.id === id);

    if (index === -1) return null;

    events[index] = {
      ...events[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    this.saveEvents(events);
    return events[index];
  }

  /**
   * Supprimer un événement
   */
  deleteEvent(id: string | number): boolean {
    const events = this.getAllEvents();
    const filtered = events.filter(e => e.id !== id);

    if (filtered.length === events.length) return false;

    this.saveEvents(filtered);
    return true;
  }

  /**
   * Obtenir les événements pour une date
   */
  getEventsForDate(date: string): CalendarEventFull[] {
    const events = this.getAllEvents();
    return events.filter(e => e.date === date);
  }

  /**
   * Obtenir les événements pour une période
   */
  getEventsForPeriod(startDate: string, endDate: string): CalendarEventFull[] {
    const events = this.getAllEvents();
    return events.filter(e => e.date >= startDate && e.date <= endDate);
  }

  /**
   * Obtenir les événements du mois
   */
  getEventsForMonth(year: number, month: number): CalendarEventFull[] {
    const startDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month + 1).padStart(2, '0')}-31`;
    return this.getEventsForPeriod(startDate, endDate);
  }

  /**
   * Obtenir les événements à venir
   */
  getUpcomingEvents(limit: number = 10): CalendarEventFull[] {
    const today = new Date().toISOString().split('T')[0];
    const events = this.getAllEvents();
    
    return events
      .filter(e => e.date >= today)
      .sort((a, b) => {
        if (a.date !== b.date) {
          return a.date.localeCompare(b.date);
        }
        return (a.startTime || '').localeCompare(b.startTime || '');
      })
      .slice(0, limit);
  }

  /**
   * Obtenir les événements par type
   */
  getEventsByType(type: CalendarEventFull['type']): CalendarEventFull[] {
    const events = this.getAllEvents();
    return events.filter(e => e.type === type);
  }

  /**
   * Rechercher des événements
   */
  searchEvents(query: string): CalendarEventFull[] {
    const events = this.getAllEvents();
    const lowerQuery = query.toLowerCase();

    return events.filter(e =>
      e.title.toLowerCase().includes(lowerQuery) ||
      e.description?.toLowerCase().includes(lowerQuery) ||
      e.location?.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Créer des événements récurrents
   */
  createRecurringEvents(
    baseEvent: Omit<CalendarEventFull, 'id' | 'created_at' | 'updated_at'>,
    endDate: string
  ): CalendarEventFull[] {
    if (!baseEvent.recurring || baseEvent.recurring === 'none') {
      return [this.createEvent(baseEvent)];
    }

    const events: CalendarEventFull[] = [];
    const startDate = new Date(baseEvent.date);
    const end = new Date(endDate);
    let currentDate = new Date(startDate);

    while (currentDate <= end) {
      const event = this.createEvent({
        ...baseEvent,
        date: currentDate.toISOString().split('T')[0],
      });
      events.push(event);

      // Calculer la prochaine date
      switch (baseEvent.recurring) {
        case 'daily':
          currentDate.setDate(currentDate.getDate() + 1);
          break;
        case 'weekly':
          currentDate.setDate(currentDate.getDate() + 7);
          break;
        case 'monthly':
          currentDate.setMonth(currentDate.getMonth() + 1);
          break;
        case 'yearly':
          currentDate.setFullYear(currentDate.getFullYear() + 1);
          break;
      }
    }

    return events;
  }

  /**
   * Vérifier les conflits d'horaire
   */
  hasConflict(date: string, startTime: string, endTime: string, excludeId?: string | number): boolean {
    const events = this.getEventsForDate(date);

    return events.some(e => {
      if (excludeId && e.id === excludeId) return false;
      if (!e.startTime || !e.endTime) return false;

      // Vérifier le chevauchement
      return (
        (startTime >= e.startTime && startTime < e.endTime) ||
        (endTime > e.startTime && endTime <= e.endTime) ||
        (startTime <= e.startTime && endTime >= e.endTime)
      );
    });
  }

  /**
   * Obtenir les statistiques
   */
  getStats(): {
    total: number;
    byType: Record<string, number>;
    upcoming: number;
    thisMonth: number;
  } {
    const events = this.getAllEvents();
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();

    const byType: Record<string, number> = {};
    events.forEach(e => {
      const type = e.type || 'other';
      byType[type] = (byType[type] || 0) + 1;
    });

    return {
      total: events.length,
      byType,
      upcoming: events.filter(e => e.date >= today).length,
      thisMonth: events.filter(e => {
        const eventDate = new Date(e.date);
        return eventDate.getMonth() === thisMonth && eventDate.getFullYear() === thisYear;
      }).length,
    };
  }

  /**
   * Exporter les événements (iCal format)
   */
  exportToICalendar(): string {
    const events = this.getAllEvents();
    
    let ical = 'BEGIN:VCALENDAR\n';
    ical += 'VERSION:2.0\n';
    ical += 'PRODID:-//Oisillons Bleu//Calendar//FR\n';
    ical += 'CALSCALE:GREGORIAN\n';

    events.forEach(event => {
      ical += 'BEGIN:VEVENT\n';
      ical += `UID:${event.id}@oisillons.cd\n`;
      ical += `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z\n`;
      ical += `DTSTART:${event.date.replace(/-/g, '')}${event.startTime ? 'T' + event.startTime.replace(':', '') + '00' : ''}\n`;
      if (event.endTime) {
        ical += `DTEND:${event.date.replace(/-/g, '')}T${event.endTime.replace(':', '')}00\n`;
      }
      ical += `SUMMARY:${event.title}\n`;
      if (event.description) {
        ical += `DESCRIPTION:${event.description}\n`;
      }
      if (event.location) {
        ical += `LOCATION:${event.location}\n`;
      }
      ical += 'END:VEVENT\n';
    });

    ical += 'END:VCALENDAR\n';
    return ical;
  }

  /**
   * Télécharger le calendrier
   */
  downloadCalendar(): void {
    const ical = this.exportToICalendar();
    const blob = new Blob([ical], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'oisillons_calendar.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export const calendarService = new CalendarService();
