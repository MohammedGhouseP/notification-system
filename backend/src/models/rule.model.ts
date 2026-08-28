// The comparison operators a rule's condition can use.
export type RuleOperator = '<' | '<=' | '>' | '>=' | '==' | '!=';

// A notification rule, e.g. "Low Inventory Alert: inventory < 100".
export interface Rule {
  id: string;
  name: string;
  field: string; // the event field this rule watches, e.g. "inventory"
  operator: RuleOperator;
  threshold: number;
  recipient: string; // email address the notification would be sent to
  message: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

// Shape of the payload the client sends when creating a rule.
// (id/timestamps/enabled are assigned by the server.)
export interface CreateRuleDto {
  name: string;
  field: string;
  operator: RuleOperator;
  threshold: number;
  recipient: string;
  message: string;
}

// Every field is optional on update - partial edits are allowed.
export type UpdateRuleDto = Partial<CreateRuleDto>;

export const RULE_OPERATORS: RuleOperator[] = ['<', '<=', '>', '>=', '==', '!='];
