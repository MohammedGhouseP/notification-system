import { v4 as uuidv4 } from 'uuid';
import { store } from '../data/store';
import { CreateRuleDto, Rule, RuleOperator, UpdateRuleDto } from '../models/rule.model';

// A small custom error so controllers can tell "not found" apart from
// unexpected failures and reply with the right HTTP status.
export class NotFoundError extends Error {}

function evaluateCondition(operator: RuleOperator, actual: number, threshold: number): boolean {
  switch (operator) {
    case '<':
      return actual < threshold;
    case '<=':
      return actual <= threshold;
    case '>':
      return actual > threshold;
    case '>=':
      return actual >= threshold;
    case '==':
      return actual === threshold;
    case '!=':
      return actual !== threshold;
    default:
      return false;
  }
}

function getAll(): Rule[] {
  // Newest first - nicer for a "recently added" view.
  return [...store.rules].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function getById(id: string): Rule {
  const rule = store.rules.find((r) => r.id === id);
  if (!rule) {
    throw new NotFoundError(`Rule ${id} not found`);
  }
  return rule;
}

function create(dto: CreateRuleDto): Rule {
  const now = new Date().toISOString();
  const rule: Rule = {
    id: uuidv4(),
    name: dto.name.trim(),
    field: dto.field.trim(),
    operator: dto.operator,
    threshold: dto.threshold,
    recipient: dto.recipient.trim(),
    message: dto.message.trim(),
    enabled: true,
    createdAt: now,
    updatedAt: now,
  };
  store.rules.push(rule);
  return rule;
}

function update(id: string, dto: UpdateRuleDto): Rule {
  const rule = getById(id);
  Object.assign(rule, dto, { updatedAt: new Date().toISOString() });
  return rule;
}

function remove(id: string): void {
  const index = store.rules.findIndex((r) => r.id === id);
  if (index === -1) {
    throw new NotFoundError(`Rule ${id} not found`);
  }
  store.rules.splice(index, 1);
}

function toggle(id: string): Rule {
  const rule = getById(id);
  rule.enabled = !rule.enabled;
  rule.updatedAt = new Date().toISOString();
  return rule;
}

// Returns every ENABLED rule whose field matches the event and whose
// condition is satisfied by the event's value.
function findMatchingRules(field: string, value: number): Rule[] {
  return store.rules.filter(
    (rule) => rule.enabled && rule.field === field && evaluateCondition(rule.operator, value, rule.threshold),
  );
}

export const ruleService = {
  getAll,
  getById,
  create,
  update,
  remove,
  toggle,
  findMatchingRules,
};
