import { Router } from 'express';
import { eventController } from '../controllers/event.controller';

export const eventRoutes = Router();

eventRoutes.post('/trigger', eventController.trigger);
