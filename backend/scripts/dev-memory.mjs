/**
 * Dev convenience: sobe a API usando um MongoDB EM MEMÓRIA (mongodb-memory-server).
 *
 * Serve para rodar/demonstrar o sistema sem precisar configurar o Atlas.
 * ATENÇÃO: os dados são apagados ao parar o processo. Para persistir de verdade,
 * use `npm run dev` com a MONGODB_URI do Atlas no .env.
 *
 * Rodar:  npm run dev:memory
 */
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri('datapro');
console.log('[dev:memory] MongoDB em memória pronto. Dados NÃO são persistidos.');

// Importa o server só depois de definir a URI (o config lê o env no import).
await import('../src/server.js');

const shutdown = async () => {
  await mongo.stop();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
