import { Request, Response } from 'express';
import { NotFoundError, ruleService } from '../services/rule.service';
import { validateRulePayload } from '../utils/validate-rule';

function getAll(_req: Request, res: Response): void {
  res.json(ruleService.getAll());
}

function getOne(req: Request, res: Response): void {
  try {
    res.json(ruleService.getById(req.params.id));
  } catch (err) {
    handleError(err, res);
  }
}

function create(req: Request, res: Response): void {
  const { valid, errors } = validateRulePayload(req.body, false);
  if (!valid) {
    res.status(400).json({ errors });
    return;
  }
  const rule = ruleService.create(req.body);
  res.status(201).json(rule);
}

function update(req: Request, res: Response): void {
  const { valid, errors } = validateRulePayload(req.body, true);
  if (!valid) {
    res.status(400).json({ errors });
    return;
  }
  try {
    res.json(ruleService.update(req.params.id, req.body));
  } catch (err) {
    handleError(err, res);
  }
}

function remove(req: Request, res: Response): void {
  try {
    ruleService.remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    handleError(err, res);
  }
}

function toggle(req: Request, res: Response): void {
  try {
    res.json(ruleService.toggle(req.params.id));
  } catch (err) {
    handleError(err, res);
  }
}

function handleError(err: unknown, res: Response): void {
  if (err instanceof NotFoundError) {
    res.status(404).json({ errors: [err.message] });
    return;
  }
  console.error(err);
  res.status(500).json({ errors: ['Something went wrong'] });
}

export const ruleController = { getAll, getOne, create, update, remove, toggle };
