import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-list.component.html',
  styleUrl: './notification-list.component.scss',
})
export class NotificationListComponent {
  readonly notificationService = inject(NotificationService);

  async onClearAll(): Promise<void> {
    const confirmed = window.confirm('Clear all notifications?');
    if (!confirmed) return;
    await this.notificationService.clearAll();
  }
}
