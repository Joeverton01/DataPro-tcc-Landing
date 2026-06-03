import dotenv from 'dotenv';

dotenv.config();

/**
 * Centraliza a leitura das variaveis de ambiente, aplicando valores
 * padrao seguros para o ambiente de desenvolvimento local.
 */
export const config = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-troque-em-producao',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  // String de conexao do MongoDB (Atlas ou local). Obrigatoria para iniciar a API.
  mongoUri: process.env.MONGODB_URI || '',
};
