import { ruleService } from '../services/rule.service';
import { store } from './store';

export function seedDemoData(): void {
  if (store.rules.length > 0) return; // already seeded

  ruleService.create({
    name: 'Low Inventory Alert',
    field: 'inventory',
    operator: '<',
    threshold: 100,
    recipient: 'operations@company.com',
    message: 'Inventory is running low.',
  });
}
