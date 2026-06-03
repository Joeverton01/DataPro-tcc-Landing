/**
 * Logger minimalista com timestamp e nivel.
 * Mantido simples de proposito (requisito do MVP: "logs basicos").
 */
const stamp = () => new Date().toISOString();

export const logger = {
  info: (...args) => console.log(`[INFO]  ${stamp()}`, ...args),
  warn: (...args) => console.warn(`[WARN]  ${stamp()}`, ...args),
  error: (...args) => console.error(`[ERROR] ${stamp()}`, ...args),
};

/**
 * Middleware de log de requisicoes HTTP.
 */
export function requestLogger(req, _res, next) {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
}
