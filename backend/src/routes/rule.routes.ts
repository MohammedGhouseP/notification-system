import { Router } from 'express';
import { ruleController } from '../controllers/rule.controller';

export const ruleRoutes = Router();

ruleRoutes.get('/', ruleController.getAll);
ruleRoutes.get('/:id', ruleController.getOne);
ruleRoutes.post('/', ruleController.create);
ruleRoutes.put('/:id', ruleController.update);
ruleRoutes.delete('/:id', ruleController.remove);
ruleRoutes.patch('/:id/toggle', ruleController.toggle);
