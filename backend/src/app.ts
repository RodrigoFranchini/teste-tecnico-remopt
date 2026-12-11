import path from 'node:path';
import cors from 'cors';
import express, { type Express } from 'express';
import { config } from './config/env';
import { errorHandler, notFoundHandler } from './errors/errorHandler';
import { router } from './routes';

/** Monta o app Express sem dar listen (os testes usam o app direto com Supertest). */
export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json());
  // Fotos dos produtos: backend/public/images (funciona a partir de src/ e de dist/).
  app.use('/images', express.static(path.join(__dirname, '..', 'public', 'images'), { maxAge: '7d' }));
  // Fotos enviadas pela tela de admin. O nome do arquivo é único, então pode ir para o cache.
  app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d', immutable: true }));
  app.use(router);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
