import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../api-base-url';
import { Notification } from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_BASE_URL}/notifications`;

  readonly notifications = signal<Notification[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async loadNotifications(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const notifications = await firstValueFrom(this.http.get<Notification[]>(this.baseUrl));
      this.notifications.set(notifications);
    } catch {
      this.error.set('Could not load notifications.');
    } finally {
      this.loading.set(false);
    }
  }

  async clearAll(): Promise<void> {
    await firstValueFrom(this.http.delete<void>(this.baseUrl));
    await this.loadNotifications();
  }
}
