import cors from 'cors';
import express, { type Express } from 'express';
import { errorHandler, notFoundHandler } from './errors/errorHandler';
import { router } from './routes';

/** Monta o app Express sem dar listen (os testes usam o app direto com Supertest). */
export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json());
  app.use(router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
