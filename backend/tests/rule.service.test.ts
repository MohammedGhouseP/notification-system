import { store } from '../src/data/store';
import { ruleService, NotFoundError } from '../src/services/rule.service';

const baseDto = {
  name: 'Low Inventory Alert',
  field: 'inventory',
  operator: '<' as const,
  threshold: 100,
  recipient: 'operations@company.com',
  message: 'Inventory is running low.',
};

describe('ruleService', () => {
  beforeEach(() => {
    store.rules.length = 0;
    store.notifications.length = 0;
  });

  it('creates a rule with generated id and enabled = true', () => {
    const rule = ruleService.create(baseDto);
    expect(rule.id).toBeDefined();
    expect(rule.enabled).toBe(true);
    expect(rule.name).toBe('Low Inventory Alert');
  });

  it('lists all created rules', () => {
    ruleService.create(baseDto);
    ruleService.create({ ...baseDto, name: 'Second rule' });
    expect(ruleService.getAll()).toHaveLength(2);
  });

  it('updates a rule', () => {
    const rule = ruleService.create(baseDto);
    const updated = ruleService.update(rule.id, { threshold: 50 });
    expect(updated.threshold).toBe(50);
  });

  it('throws NotFoundError when updating a missing rule', () => {
    expect(() => ruleService.update('missing-id', { threshold: 50 })).toThrow(NotFoundError);
  });

  it('deletes a rule', () => {
    const rule = ruleService.create(baseDto);
    ruleService.remove(rule.id);
    expect(ruleService.getAll()).toHaveLength(0);
  });

  it('toggles enabled on and off', () => {
    const rule = ruleService.create(baseDto);
    expect(ruleService.toggle(rule.id).enabled).toBe(false);
    expect(ruleService.toggle(rule.id).enabled).toBe(true);
  });

  describe('findMatchingRules', () => {
    it('matches a "<" rule when the value is below the threshold', () => {
      ruleService.create(baseDto); // inventory < 100
      const matches = ruleService.findMatchingRules('inventory', 75);
      expect(matches).toHaveLength(1);
    });

    it('does not match when the value does not satisfy the condition', () => {
      ruleService.create(baseDto); // inventory < 100
      const matches = ruleService.findMatchingRules('inventory', 150);
      expect(matches).toHaveLength(0);
    });

    it('ignores disabled rules', () => {
      const rule = ruleService.create(baseDto);
      ruleService.toggle(rule.id); // disable
      const matches = ruleService.findMatchingRules('inventory', 75);
      expect(matches).toHaveLength(0);
    });

    it('ignores rules for a different field', () => {
      ruleService.create(baseDto); // watches "inventory"
      const matches = ruleService.findMatchingRules('temperature', 75);
      expect(matches).toHaveLength(0);
    });

    it('supports >, >=, ==, != operators', () => {
      ruleService.create({ ...baseDto, field: 'temp', operator: '>', threshold: 30 });
      ruleService.create({ ...baseDto, field: 'temp', operator: '>=', threshold: 30 });
      ruleService.create({ ...baseDto, field: 'temp', operator: '==', threshold: 30 });
      ruleService.create({ ...baseDto, field: 'temp', operator: '!=', threshold: 99 });

      const matches = ruleService.findMatchingRules('temp', 30);
      // ">" (30 > 30 = false) should NOT match; the other three should.
      expect(matches).toHaveLength(3);
    });
  });
});
