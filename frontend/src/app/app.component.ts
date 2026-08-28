import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RuleFormComponent } from './features/rules/rule-form/rule-form.component';
import { RuleListComponent } from './features/rules/rule-list/rule-list.component';
import { EventTriggerComponent } from './features/events/event-trigger/event-trigger.component';
import { NotificationListComponent } from './features/notifications/notification-list/notification-list.component';
import { RuleService } from './core/services/rule.service';
import { NotificationService } from './core/services/notification.service';
import { Rule } from './core/models/rule.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RuleFormComponent, RuleListComponent, EventTriggerComponent, NotificationListComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  private readonly ruleService = inject(RuleService);
  private readonly notificationService = inject(NotificationService);

  // The rule currently being edited, or null when the form is in "create" mode.
  // Owned here (not inside RuleFormComponent) so RuleListComponent's "Edit"
  // button can trigger it.
  readonly editingRule = signal<Rule | null>(null);

  ngOnInit(): void {
    this.ruleService.loadRules();
    this.notificationService.loadNotifications();
  }

  onEditRule(rule: Rule): void {
    this.editingRule.set(rule);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onFormDone(): void {
    this.editingRule.set(null);
  }
}
