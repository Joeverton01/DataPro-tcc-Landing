import mongoose from 'mongoose';
import { config } from './config.js';
import { logger } from './logger.js';
import { User } from './models/User.js';

/**
 * Camada de acesso a dados (MongoDB via Mongoose).
 *
 * A interface (findUserByEmail, findUserById, createUser, publicUser) isola os
 * controllers do banco. Funciona com MongoDB Atlas (nuvem) ou local — basta
 * apontar a variável MONGODB_URI no .env.
 */

/** Conecta ao MongoDB. Deve ser chamado uma vez no boot do servidor. */
export async function connectDB(uri = config.mongoUri) {
  if (!uri) {
    throw new Error(
      'MONGODB_URI não definida. Crie backend/.env e informe a string de conexão do MongoDB Atlas.'
    );
  }

  mongoose.connection.on('connected', () =>
    logger.info('MongoDB conectado:', mongoose.connection.name)
  );
  mongoose.connection.on('error', (err) => logger.error('Erro no MongoDB:', err.message));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB desconectado'));

  // Falha rápido (10s) se a string/credenciais/IP não estiverem corretos.
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection;
}

/** Fecha a conexão (usado em testes e shutdown). */
export async function disconnectDB() {
  await mongoose.disconnect();
}

export async function findUserByEmail(email) {
  return User.findOne({ email: String(email).trim().toLowerCase() });
}

export async function findUserById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return User.findById(id);
}

export async function createUser({ role, name, email, password }) {
  return User.create({ role, name, email, password });
}

/** Remove a senha e normaliza o _id antes de devolver o usuário ao cliente. */
export function publicUser(user) {
  if (!user) return null;
  return {
    id: user._id.toString(),
    role: user.role,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}
