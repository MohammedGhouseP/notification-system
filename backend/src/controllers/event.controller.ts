import { Request, Response } from 'express';
import { ruleService } from '../services/rule.service';
import { notificationService } from '../services/notification.service';
import { EventResult } from '../models/notification.model';

function trigger(req: Request, res: Response): void {
  const { field, value } = req.body ?? {};

  if (typeof field !== 'string' || field.trim().length === 0) {
    res.status(400).json({ errors: ['field is required (e.g. "inventory")'] });
    return;
  }
  if (typeof value !== 'number' || Number.isNaN(value)) {
    res.status(400).json({ errors: ['value is required and must be a number'] });
    return;
  }

  const matchedRules = ruleService.findMatchingRules(field, value);
  const notifications = notificationService.generateForRules(matchedRules, { field, value });

  const result: EventResult = {
    event: { field, value },
    matchedRules: matchedRules.length,
    notifications,
  };

  res.status(200).json(result);
}

export const eventController = { trigger };
