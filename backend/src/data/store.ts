import { Rule } from '../models/rule.model';
import { Notification } from '../models/notification.model';

/**
 * Simple in-memory "database".
 *
 * The assignment doesn't require persistence or real email delivery, so we
 * keep everything in memory for the lifetime of the process. Swapping this
 * out for a real DB later only means changing rule.service.ts /
 * notification.service.ts - nothing else touches this file directly.
 */
class InMemoryStore {
  rules: Rule[] = [];
  notifications: Notification[] = [];
}

export const store = new InMemoryStore();
