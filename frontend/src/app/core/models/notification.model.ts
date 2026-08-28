// Mirrors the backend's Notification shape (backend/src/models/notification.model.ts).
export interface Notification {
  id: string;
  ruleId: string;
  ruleName: string;
  recipient: string;
  message: string;
  eventField: string;
  eventValue: number;
  triggeredAt: string;
}

// What the "trigger a sample event" form sends to the API.
export interface EventFormValue {
  field: string;
  value: number;
}

// What POST /api/events/trigger responds with.
export interface EventResult {
  event: EventFormValue;
  matchedRules: number;
  notifications: Notification[];
}
