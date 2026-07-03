import express, { Application, Request, Response } from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes';
import gameRoutes from './routes/game.routes';
import userRoutes from './routes/user.routes';
import promotionRoutes from './routes/promotion.routes';
import transactionRoutes from './routes/transaction.routes';
import stripeRoutes from './routes/stripe.routes';

export function createApp(): Application {
  const app: Application = express();

  app.use(cors());
  app.use('/api/stripe', stripeRoutes);
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use('/api/auth', authRoutes);
  app.use('/api/games', gameRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/promotions', promotionRoutes);
  app.use('/api/transactions', transactionRoutes);

  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'OK', message: 'Cassanova API is running' });
  });

  return app;
}

const app = createApp();

export default app;
