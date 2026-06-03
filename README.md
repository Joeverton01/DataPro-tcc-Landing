# DataPro — MVP

> Primeira versão funcional do **DataPro**: a ponte oficial entre **escolas técnicas** e **empresas**.
> Este MVP entrega a **landing page** institucional na rota `/` mais o núcleo de acesso: **Cadastro,
> Login, Logout** e a **Home** de cada perfil (Escola e Empresa). Funcionalidades avançadas descritas
> no Plano de Projeto (currículos, busca de talentos, geração de PDF, perfil Aluno, etc.) **não** fazem
> parte desta fase.

Arquitetura inspirada no vídeo de referência (*"Aprendendo React do Zero, Conectando Back e Front End,
e Consumindo API"*): **frontend React** consumindo uma **API Node.js**.

---

## 🧱 Arquitetura

```
┌──────────────────────────┐       HTTP + JWT        ┌──────────────────────────┐
│  Frontend (React + Vite)  │ ──────────────────────► │  Backend (Node + Express)│
│  /  Landing (template)    │ ◄────────────────────── │  /api/auth (register,    │
│  /login /cadastro /home-* │                         │  login, me)              │
│  React Router + Axios     │                         └────────────┬─────────────┘
└──────────────────────────┘                                      │ Mongoose
                                                       ┌───────────▼───────────┐
                                                       │   MongoDB (Atlas)      │
                                                       │   coleção: users       │
                                                       └────────────────────────┘
```

**Decisões técnicas**
- **JWT** assinado no backend, guardado no `localStorage` do navegador → sessão persiste ao recarregar.
- **bcryptjs** para hash de senha (nunca armazenada em texto puro).
- **MongoDB + Mongoose**: o banco é o **MongoDB Atlas** (nuvem). A camada de acesso a dados
  (`backend/src/db.js` + `backend/src/models/User.js`) é isolada dos controllers, e a string de
  conexão fica em `MONGODB_URI`.
- **Dev sem Atlas**: `npm run dev:memory` sobe um MongoDB **em memória** para rodar/demonstrar o
  sistema na hora (dados não persistem). Os testes (`npm test`) usam o mesmo mecanismo.

---

## 📁 Estrutura de pastas

```
DataProv1/
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── scripts/dev-memory.mjs     # sobe a API com MongoDB em memória (dev/demo)
│   ├── test/auth.integration.mjs  # testes de integração (MongoDB em memória)
│   └── src/
│       ├── server.js              # boot: conecta no Mongo e abre a porta
│       ├── app.js                 # cria/configura o Express (testável)
│       ├── config.js              # leitura de variáveis de ambiente
│       ├── logger.js              # logs básicos + middleware de request
│       ├── db.js                  # conexão Mongoose + repositório de usuários
│       ├── models/User.js         # schema/modelo Mongoose (coleção users)
│       ├── middleware/auth.js     # requireAuth / requireRole (controle de acesso)
│       ├── controllers/authController.js
│       └── routes/authRoutes.js
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── .env.example
│   ├── public/
│   │   └── landing/              # template estático da landing (CSS/JS/imagens)
│   │       ├── assets/
│   │       └── vendor/
│   └── src/
│       ├── main.jsx               # entrypoint + providers
│       ├── App.jsx                # rotas
│       ├── theme.css              # paleta oficial DataPro
│       ├── api/client.js          # axios + injeção do token
│       ├── auth/AuthContext.jsx   # estado de sessão (login/register/logout)
│       ├── auth/ProtectedRoute.jsx# proteção por autenticação e perfil
│       ├── assets/datapro-logo.png
│       ├── landing/landingBody.html # markup do template (injetado pela Landing)
│       ├── components/DashboardLayout.jsx
│       └── pages/
│           ├── Landing.jsx        # rota "/" — landing institucional
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── HomeEscola.jsx
│           └── HomeEmpresa.jsx
├── start.ps1                      # script de inicialização (Windows)
├── start.sh                       # script de inicialização (Linux/macOS)
└── README.md
```

---

## 🗄️ Banco de dados (MongoDB)

Banco: **MongoDB** (Atlas). Apenas a coleção necessária para autenticação e perfis foi criada — o
perfil é representado pelo campo `role`, evitando coleções especulativas. Schema em
[`models/User.js`](backend/src/models/User.js).

**Coleção `users`:**

| Campo        | Tipo                  | Descrição                              |
|--------------|-----------------------|----------------------------------------|
| `_id`        | ObjectId              | Identificador único (exposto como `id`)|
| `role`       | `escola` \| `empresa` | Perfil do usuário                      |
| `name`       | string                | Nome da escola **ou** da empresa       |
| `email`      | string (índice único) | E-mail de acesso                       |
| `password`   | string (hash bcrypt)  | Senha — nunca em texto puro            |
| `createdAt`  | Date                  | Data de criação (timestamps)           |
| `updatedAt`  | Date                  | Data de atualização (timestamps)       |

---

## ✅ Pré-requisitos

- **Node.js 18+** (testado em Node 24) e **npm**.
- Uma conta no **MongoDB Atlas** (gratuita) — **ou** use `npm run dev:memory` para rodar sem Atlas.

### Configurando o MongoDB Atlas

1. Crie uma conta em <https://www.mongodb.com/atlas> e um **cluster gratuito (M0)**.
2. Em **Database Access**, crie um usuário com senha.
3. Em **Network Access**, libere seu IP (ou `0.0.0.0/0` para testes).
4. Em **Connect → Drivers**, copie a *connection string* (formato `mongodb+srv://...`).
5. Cole em `backend/.env` na variável `MONGODB_URI`, incluindo o nome do banco `datapro`:
   ```
   MONGODB_URI=mongodb+srv://USUARIO:SENHA@cluster0.xxxxx.mongodb.net/datapro?retryWrites=true&w=majority
   ```

---

## 🚀 Como rodar localmente

### Opção A — Script automático

**Windows (PowerShell):**
```powershell
./start.ps1
```

**Linux / macOS:**
```bash
bash start.sh
```

O script instala as dependências (se necessário), cria os arquivos `.env` a partir dos exemplos e
sobe a API (porta **4000**) e o frontend (porta **5173**).
> ⚠️ Preencha `MONGODB_URI` em `backend/.env` antes (ou use a Opção B com `dev:memory`).

### Opção B — Manual (dois terminais)

**Terminal 1 — backend:**
```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# Edite o .env e cole sua MONGODB_URI do Atlas, depois:
npm start
# OU, para rodar sem configurar o Atlas (MongoDB em memória, dados não persistem):
npm run dev:memory
```

**Terminal 2 — frontend:**
```bash
cd frontend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev
```

Acesse **http://localhost:5173**.

### Rodar os testes (não precisa de Atlas)

```bash
cd backend
npm test
```
Sobe um MongoDB em memória e valida todo o fluxo de autenticação (9 verificações).

---

## 🔑 Variáveis de ambiente

### `backend/.env`
| Variável         | Padrão                          | Descrição                                   |
|------------------|---------------------------------|---------------------------------------------|
| `MONGODB_URI`    | *(vazio — obrigatório)*         | String de conexão do MongoDB Atlas          |
| `PORT`           | `4000`                          | Porta da API                                |
| `JWT_SECRET`     | *(troque em produção)*          | Segredo para assinar os tokens              |
| `JWT_EXPIRES_IN` | `7d`                            | Expiração do token de sessão                |
| `CORS_ORIGIN`    | `http://localhost:5173`         | Origem liberada para o frontend             |

> `MONGODB_URI` é obrigatória para `npm start`/`npm run dev`. Com `npm run dev:memory` ela é
> preenchida automaticamente por um MongoDB em memória.

### `frontend/.env`
| Variável        | Padrão                          | Descrição                          |
|-----------------|---------------------------------|------------------------------------|
| `VITE_API_URL`  | `http://localhost:4000/api`     | URL base da API                    |

---

## 🧭 Rotas do frontend

| Rota             | Acesso              | Descrição                                            |
|------------------|---------------------|------------------------------------------------------|
| `/`              | Público             | **Landing page** institucional do DataPro            |
| `/login`         | Público             | Tela de login                                        |
| `/cadastro`      | Público             | Tela de cadastro (Escola ou Empresa)                 |
| `/home-escola`   | Protegida (escola)  | Home do perfil Escola                                |
| `/home-empresa`  | Protegida (empresa) | Home do perfil Empresa                               |

### Landing page (rota `/`)

A landing é o template estático original do grupo (HTML + Bootstrap + jQuery: Owl Carousel, Isotope,
animações). Para mantê-la **fiel ao design** sem reescrever ~740 linhas em JSX, ela é integrada assim:

- Os arquivos do template ficam em `frontend/public/landing/` (`assets/` e `vendor/`), servidos em `/landing/...`.
- O componente [`Landing.jsx`](frontend/src/pages/Landing.jsx) injeta o markup
  ([`landingBody.html`](frontend/src/landing/landingBody.html)) e carrega o CSS/JS do template
  **somente enquanto a rota `/` está montada**. Ao sair, tudo é removido — assim o Bootstrap do
  template **não vaza** estilo para as telas de Login/Cadastro/Home.
- Os botões **"Fazer Login"** e **"Acessar Sistema"** da landing são conectados ao React Router:
  levam para `/login` (ou direto para a home do perfil, se o usuário já estiver autenticado).

> Observação: o `StrictMode` foi removido no `main.jsx` de propósito — o duplo *mount/unmount* dele
> em desenvolvimento causaria dupla inicialização das bibliotecas imperativas (jQuery/Owl/Isotope).

---

## 🔌 Endpoints da API

| Método | Rota                 | Autenticação | Descrição                                  |
|--------|----------------------|--------------|--------------------------------------------|
| GET    | `/api/health`        | —            | Healthcheck                                |
| POST   | `/api/auth/register` | —            | Cria conta (`role`, `name`, `email`, `password`) |
| POST   | `/api/auth/login`    | —            | Autentica e retorna `token` + `user`       |
| GET    | `/api/auth/me`       | Bearer JWT   | Retorna o usuário autenticado              |

Exemplo de cadastro:
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"role":"escola","name":"ETE Jurandir Bezerra Lins","email":"escola@ete.com","password":"senha123"}'
```

---

## 🧪 Checklist de validação

- [x] API conecta no **MongoDB** e persiste os usuários na coleção `users` (`id` = ObjectId).
- [x] `npm test` (MongoDB em memória) passa nas **9 verificações** de autenticação.
- [x] **Landing page** carrega na rota `/` com carrossel, seções e imagens funcionando.
- [x] Botões **"Fazer Login"** / **"Acessar Sistema"** da landing levam ao sistema React.
- [x] Sair da landing **remove** o CSS/JS do template (não polui as telas de auth).
- [x] Cadastro de **Escola** cria conta e já autentica.
- [x] Cadastro de **Empresa** cria conta e já autentica.
- [x] Login com credenciais válidas retorna token.
- [x] Login com senha errada → **401**.
- [x] E-mail duplicado no cadastro → **409**.
- [x] Senha com menos de 6 caracteres → **400**.
- [x] Após login, **Escola** vai para `/home-escola` e **Empresa** para `/home-empresa`.
- [x] Home Escola mostra nome, e-mail, tipo de usuário, menu lateral e botão **Sair**.
- [x] Home Empresa mostra nome, e-mail, tipo de usuário, menu lateral e botão **Sair**.
- [x] **Logout** limpa a sessão e volta para `/login`.
- [x] **Sessão persiste** ao recarregar a página (restaurada via `/auth/me`).
- [x] **Controle de acesso por perfil**: Empresa não acessa `/home-escola` (e vice-versa).
- [x] Rota protegida sem token → **401**; senha nunca retornada ao cliente.
- [x] Layout **responsivo** (colunas empilham em telas estreitas).

---

## 🎨 Identidade visual

Paleta oficial extraída do Plano de Projeto:

| Cor          | Hex       |
|--------------|-----------|
| Azul escuro  | `#0A2540` |
| Azul médio   | `#2F80ED` |
| Ciano (tech) | `#2D9CDB` |
| Laranja      | `#F2994A` |

---

## 🔭 Melhorias futuras (fora do escopo deste MVP — **não implementadas**)

- Perfil **Aluno** com cadastro guiado por token institucional.
- Validação institucional: **Número MEC**, **Token Escolar**, **CNPJ** da empresa.
- Geração automática de **currículo em PDF**.
- **Busca de talentos** por curso, idade, competências e palavras-chave.
- **"Carrinho de selecionados"** para empresas.
- Dashboard de gestão e **acompanhamento de egressos**.
- Índices/validações adicionais no MongoDB e *seed* de dados de exemplo.
- **Refresh tokens**, recuperação de senha e verificação de e-mail.
- Testes automatizados (unitários e e2e) e pipeline de CI.
- Conformidade plena com a **LGPD**.

---

## 📌 Observações sobre o escopo

Conforme solicitado, itens da documentação que **não** são necessários para Login, Cadastro ou Home
dos perfis Escola e Empresa foram **deliberadamente ignorados** nesta fase. O foco foi simplicidade,
funcionamento e fidelidade ao fluxo principal.
