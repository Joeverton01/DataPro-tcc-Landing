import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { createUser, findUserByEmail, publicUser } from '../db.js';
import { logger } from '../logger.js';

const VALID_ROLES = ['escola', 'empresa'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

/**
 * POST /auth/register
 * Cria um usuario do tipo Escola ou Empresa.
 */
export async function register(req, res) {
  const { role, name, email, password } = req.body || {};

  // Validacoes basicas
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: 'Perfil invalido. Use "escola" ou "empresa".' });
  }
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: 'Informe um nome valido.' });
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Informe um e-mail valido.' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'A senha deve ter ao menos 6 caracteres.' });
  }

  if (await findUserByEmail(email)) {
    return res.status(409).json({ error: 'Ja existe uma conta com este e-mail.' });
  }

  const hash = await bcrypt.hash(password, 10);

  let user;
  try {
    user = await createUser({ role, name, email, password: hash });
  } catch (err) {
    // Índice único do MongoDB protege contra cadastro duplicado em corrida.
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'Ja existe uma conta com este e-mail.' });
    }
    throw err;
  }

  logger.info('Novo cadastro:', user.role, user.email);

  const token = signToken(user);
  return res.status(201).json({ token, user: publicUser(user) });
}

/**
 * POST /auth/login
 * Autentica e devolve token + dados do usuario.
 */
export async function login(req, res) {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Informe e-mail e senha.' });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Credenciais invalidas.' });
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return res.status(401).json({ error: 'Credenciais invalidas.' });
  }

  logger.info('Login:', user.role, user.email);
  const token = signToken(user);
  return res.json({ token, user: publicUser(user) });
}

/**
 * GET /auth/me
 * Retorna o usuario autenticado (usado para restaurar a sessao no frontend).
 */
export function me(req, res) {
  return res.json({ user: req.user });
}
