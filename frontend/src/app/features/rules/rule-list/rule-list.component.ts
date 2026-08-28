import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { Rule } from '../../../core/models/rule.model';
import { RuleService } from '../../../core/services/rule.service';

@Component({
  selector: 'app-rule-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rule-list.component.html',
  styleUrl: './rule-list.component.scss',
})
export class RuleListComponent {
  readonly ruleService = inject(RuleService);

  // Parent (AppComponent) listens for this to switch the form into edit mode.
  @Output() edit = new EventEmitter<Rule>();

  conditionLabel(rule: Rule): string {
    return `${rule.field} ${rule.operator} ${rule.threshold}`;
  }

  onEdit(rule: Rule): void {
    this.edit.emit(rule);
  }

  async onToggle(rule: Rule): Promise<void> {
    await this.ruleService.toggleRule(rule.id);
  }

  async onDelete(rule: Rule): Promise<void> {
    const confirmed = window.confirm(`Delete rule "${rule.name}"? This cannot be undone.`);
    if (!confirmed) return;
    await this.ruleService.deleteRule(rule.id);
  }
}
