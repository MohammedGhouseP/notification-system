import express, { Application, NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { ruleRoutes } from './routes/rule.routes';
import { notificationRoutes } from './routes/notification.routes';
import { eventRoutes } from './routes/event.routes';

export function createApp(): Application {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/rules', ruleRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/events', eventRoutes);

  // 404 for anything under /api that didn't match a route above.
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ errors: ['Not found'] });
  });

  // Centralized error handler (in case a controller throws synchronously
  // instead of catching its own errors).
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ errors: ['Internal server error'] });
  });

  return app;
}
