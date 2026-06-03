import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { logger, requestLogger } from './logger.js';
import authRoutes from './routes/authRoutes.js';

/**
 * Cria e configura a aplicação Express (sem subir o servidor).
 * Separado do server.js para permitir testes de integração importando o app.
 */
export function createApp() {
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());
  app.use(requestLogger);

  // Healthcheck simples
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'datapro-backend' });
  });

  // Rotas de autenticação
  app.use('/api/auth', authRoutes);

  // 404 padrão
  app.use((req, res) => {
    res.status(404).json({ error: `Rota nao encontrada: ${req.method} ${req.originalUrl}` });
  });

  // Handler de erro global
  app.use((err, _req, res, _next) => {
    logger.error(err.stack || err.message);
    res.status(500).json({ error: 'Erro interno do servidor.' });
  });

  return app;
}
