// Mirrors the backend's Rule shape (backend/src/models/rule.model.ts).
export type RuleOperator = '<' | '<=' | '>' | '>=' | '==' | '!=';

export interface Rule {
  id: string;
  name: string;
  field: string;
  operator: RuleOperator;
  threshold: number;
  recipient: string;
  message: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

// What the create/edit form sends to the API.
export interface RuleFormValue {
  name: string;
  field: string;
  operator: RuleOperator;
  threshold: number;
  recipient: string;
  message: string;
}

// Used to populate the operator <select> with a friendly label.
export const OPERATOR_OPTIONS: { value: RuleOperator; label: string }[] = [
  { value: '<', label: '< (less than)' },
  { value: '<=', label: '<= (less than or equal)' },
  { value: '>', label: '> (greater than)' },
  { value: '>=', label: '>= (greater than or equal)' },
  { value: '==', label: '== (equal to)' },
  { value: '!=', label: '!= (not equal to)' },
];
