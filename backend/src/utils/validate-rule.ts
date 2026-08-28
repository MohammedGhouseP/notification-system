import { RULE_OPERATORS, RuleOperator } from '../models/rule.model';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates a rule payload (used for both create and update - `partial`
 * controls whether missing fields are allowed).
 */
export function validateRulePayload(body: any, partial: boolean): ValidationResult {
  const errors: string[] = [];

  const has = (key: string) => Object.prototype.hasOwnProperty.call(body ?? {}, key);
  const require = (key: string) => !partial || has(key);

  if (require('name')) {
    if (typeof body.name !== 'string' || body.name.trim().length < 3) {
      errors.push('name is required and must be at least 3 characters');
    }
  }

  if (require('field')) {
    if (typeof body.field !== 'string' || body.field.trim().length === 0) {
      errors.push('field is required (e.g. "inventory")');
    }
  }

  if (require('operator')) {
    if (!RULE_OPERATORS.includes(body.operator as RuleOperator)) {
      errors.push(`operator must be one of: ${RULE_OPERATORS.join(', ')}`);
    }
  }

  if (require('threshold')) {
    if (typeof body.threshold !== 'number' || Number.isNaN(body.threshold)) {
      errors.push('threshold is required and must be a number');
    }
  }

  if (require('recipient')) {
    if (typeof body.recipient !== 'string' || !EMAIL_REGEX.test(body.recipient.trim())) {
      errors.push('recipient must be a valid email address');
    }
  }

  if (require('message')) {
    if (typeof body.message !== 'string' || body.message.trim().length < 3) {
      errors.push('message is required and must be at least 3 characters');
    }
  }

  return { valid: errors.length === 0, errors };
}
