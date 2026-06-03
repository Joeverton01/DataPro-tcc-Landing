/**
 * Teste de integração da autenticação contra um MongoDB real (em memória).
 *
 * Usa `mongodb-memory-server` para subir um mongod temporário — assim o teste
 * roda offline, sem precisar do Atlas. Em produção/dev a mesma API conecta no
 * MongoDB Atlas apenas trocando a variável MONGODB_URI.
 *
 * Rodar:  npm test
 */
import assert from 'node:assert';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../src/db.js';
import { createApp } from '../src/app.js';

let passed = 0;
const ok = (msg) => {
  passed += 1;
  console.log(`  ✓ ${msg}`);
};

async function main() {
  console.log('Iniciando MongoDB em memória...');
  const mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri('datapro');

  await connectDB(uri);
  console.log('Conectado. Subindo API...\n');

  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}/api`;

  const req = async (path, options = {}) => {
    const res = await fetch(base + path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    });
    let body = null;
    try {
      body = await res.json();
    } catch {
      /* sem corpo */
    }
    return { status: res.status, body };
  };

  try {
    // health
    assert.equal((await req('/health')).status, 200);
    ok('GET /health responde 200');

    // cadastro escola
    let r = await req('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        role: 'escola',
        name: 'ETE Jurandir Bezerra Lins',
        email: 'escola@ete.com',
        password: 'senha123',
      }),
    });
    assert.equal(r.status, 201);
    assert.equal(r.body.user.role, 'escola');
    assert.ok(r.body.token, 'token presente');
    assert.equal(r.body.user.password, undefined, 'senha NÃO retornada');
    assert.ok(r.body.user.id, 'id (do _id) presente');
    ok('POST /auth/register (escola) cria conta e retorna token sem senha');

    // cadastro empresa
    r = await req('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        role: 'empresa',
        name: 'Acme Tech',
        email: 'rh@acme.com',
        password: 'senha123',
      }),
    });
    assert.equal(r.status, 201);
    assert.equal(r.body.user.role, 'empresa');
    ok('POST /auth/register (empresa) cria conta');

    // e-mail duplicado
    r = await req('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        role: 'escola',
        name: 'Outra Escola',
        email: 'escola@ete.com',
        password: 'senha123',
      }),
    });
    assert.equal(r.status, 409);
    ok('e-mail duplicado → 409');

    // senha curta
    r = await req('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ role: 'empresa', name: 'X Corp', email: 'x@x.com', password: '123' }),
    });
    assert.equal(r.status, 400);
    ok('senha < 6 caracteres → 400');

    // login correto
    r = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'escola@ete.com', password: 'senha123' }),
    });
    assert.equal(r.status, 200);
    const token = r.body.token;
    assert.ok(token);
    ok('login válido → 200 + token');

    // senha errada
    r = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'escola@ete.com', password: 'errada' }),
    });
    assert.equal(r.status, 401);
    ok('senha errada → 401');

    // /me com token
    r = await req('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(r.status, 200);
    assert.equal(r.body.user.email, 'escola@ete.com');
    ok('GET /auth/me com token → dados do usuário');

    // /me sem token
    r = await req('/auth/me');
    assert.equal(r.status, 401);
    ok('GET /auth/me sem token → 401');

    console.log(`\n✅ Todos os ${passed} testes passaram.`);
  } finally {
    server.close();
    await disconnectDB();
    await mongo.stop();
  }
}

main().catch((err) => {
  console.error('\n❌ Teste falhou:', err);
  process.exit(1);
});
