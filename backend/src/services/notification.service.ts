import { v4 as uuidv4 } from 'uuid';
import { store } from '../data/store';
import { Rule } from '../models/rule.model';
import { EventPayload, Notification } from '../models/notification.model';

function getAll(): Notification[] {
  // Most recent first, so the newest notification is always on top.
  return [...store.notifications].sort((a, b) => b.triggeredAt.localeCompare(a.triggeredAt));
}

// Builds and stores one notification per matched rule for the given event.
function generateForRules(rules: Rule[], event: EventPayload): Notification[] {
  const created: Notification[] = rules.map((rule) => ({
    id: uuidv4(),
    ruleId: rule.id,
    ruleName: rule.name,
    recipient: rule.recipient,
    message: rule.message,
    eventField: event.field,
    eventValue: event.value,
    triggeredAt: new Date().toISOString(),
  }));

  store.notifications.push(...created);
  return created;
}

function clearAll(): void {
  store.notifications.length = 0;
}

export const notificationService = {
  getAll,
  generateForRules,
  clearAll,
};
