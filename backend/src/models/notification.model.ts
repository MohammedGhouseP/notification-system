// A notification generated when an incoming event matches a rule's condition.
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

// The payload for a "sample event", e.g. { field: "inventory", value: 75 }
export interface EventPayload {
  field: string;
  value: number;
}

// Response returned after an event has been checked against all rules.
export interface EventResult {
  event: EventPayload;
  matchedRules: number;
  notifications: Notification[];
}
