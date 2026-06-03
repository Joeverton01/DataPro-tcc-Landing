import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { findUserById, publicUser } from '../db.js';

/**
 * Middleware de controle de acesso.
 * Le o token "Bearer" do header Authorization, valida a assinatura e
 * anexa o usuario autenticado em req.user.
 */
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Token de autenticacao ausente.' });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await findUserById(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Usuario nao encontrado.' });
    }
    req.user = publicUser(user);
    next();
  } catch {
    return res.status(401).json({ error: 'Token invalido ou expirado.' });
  }
}

/**
 * Restringe uma rota a perfis especificos.
 * Uso: router.get('/x', requireAuth, requireRole('escola'), handler)
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Acesso negado para este perfil.' });
    }
    next();
  };
}
