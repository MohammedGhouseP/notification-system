import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../api-base-url';
import { EventFormValue, EventResult } from '../models/notification.model';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly http = inject(HttpClient);
  private readonly notificationService = inject(NotificationService);
  private readonly baseUrl = `${API_BASE_URL}/events`;

  // Result of the most recently triggered event, shown as feedback in the UI.
  readonly lastResult = signal<EventResult | null>(null);
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  async triggerEvent(value: EventFormValue): Promise<void> {
    this.submitting.set(true);
    this.error.set(null);
    try {
      const result = await firstValueFrom(this.http.post<EventResult>(`${this.baseUrl}/trigger`, value));
      this.lastResult.set(result);
      // A matching rule creates notifications server-side - refresh the feed.
      await this.notificationService.loadNotifications();
    } catch {
      this.error.set('Could not trigger the event. Is the backend running on port 3000?');
    } finally {
      this.submitting.set(false);
    }
  }
}
