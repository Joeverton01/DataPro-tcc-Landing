import { config } from './config.js';
import { logger } from './logger.js';
import { connectDB } from './db.js';
import { createApp } from './app.js';

/**
 * Sobe a API: primeiro conecta no MongoDB, só então abre a porta HTTP.
 * Se a conexão falhar, encerra o processo com uma mensagem clara.
 */
async function start() {
  try {
    await connectDB();
  } catch (err) {
    logger.error('Não foi possível conectar ao MongoDB:', err.message);
    logger.error('Verifique a variável MONGODB_URI em backend/.env (ex.: string do MongoDB Atlas).');
    process.exit(1);
  }

  const app = createApp();
  app.listen(config.port, () => {
    logger.info(`DataPro API rodando em http://localhost:${config.port}`);
    logger.info(`CORS liberado para ${config.corsOrigin}`);
  });
}

start();
