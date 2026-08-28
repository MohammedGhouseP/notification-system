import { Request, Response } from 'express';
import { notificationService } from '../services/notification.service';

function getAll(_req: Request, res: Response): void {
  res.json(notificationService.getAll());
}

function clearAll(_req: Request, res: Response): void {
  notificationService.clearAll();
  res.status(204).send();
}

export const notificationController = { getAll, clearAll };
