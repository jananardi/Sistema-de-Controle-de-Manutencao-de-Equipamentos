# Sistema de Controle de Manutenção de Equipamentos

Projeto Final da Disciplina de Sistema Web: sistema web interno para controlar equipamentos, ordens de serviço e o histórico de manutenções de uma empresa, substituindo planilhas e registros manuais.

**Autor:** Janaine Nardi

| Recurso | Link |
|---|---|
| Repositório | https://github.com/jananardi/Sistema-de-Controle-de-Manutencao-de-Equipamentos |
| Front-end (Firebase Hosting) | https://sistema-manutencao-9ae00.web.app |
| API (Render) | https://sistema-manutencao-tvzu.onrender.com |

## Usuários de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | administrador@exemplo.com | 123456 |
| Técnico | tecnico.teste@exemplo.com | 123456 |

> Novas contas criadas pela tela de login recebem automaticamente o perfil **Técnico**.

## Funcionalidades

- **Login** com e-mail e senha (Firebase Authentication), logout e proteção de páginas e da API (redireciona para o login quando não há sessão).
- **Dashboard** com equipamentos ativos, equipamentos em manutenção e manutenções preventivas, calculados a partir do banco.
- **Equipamentos:** cadastrar, editar, excluir, listar e pesquisar (nome ou patrimônio). Cada equipamento tem nome, patrimônio, categoria, local, data de aquisição, status e foto (Supabase Storage).
- **Categorias, Locais e Técnicos:** cadastrar, editar, excluir e listar. O cadastro de locais preenche o endereço pelo **ViaCEP**.
- **Ordens de serviço:** abrir (equipamento, técnico, descrição, prioridade, tipo), iniciar, concluir e cancelar. Ao abrir, o equipamento vai para "Em manutenção"; ao concluir, é gerado o histórico e o equipamento volta a "Ativo".
- **Histórico de manutenções** geral e por equipamento.
- **Perfis de acesso**

| Perfil | Permissões |
|---|---|
| Administrador | Todas as funcionalidades |
| Técnico | Visualiza equipamentos, ordens e histórico; atualiza o status das ordens |

O perfil é validado **no backend** (middleware `role.middleware.js`); o front-end apenas esconde o que o usuário não pode usar.

## Tecnologias

- **Front-end:** HTML5, CSS3, Bootstrap 5, JavaScript (ES6+)
- **Back-end:** Node.js, Express 5, express-validator, multer
- **Banco de dados:** Supabase PostgreSQL com Prisma ORM
- **Autenticação:** Firebase Authentication (front) e Firebase Admin (validação do token no back)
- **Arquivos:** Supabase Storage
- **API externa:** ViaCEP
- **Testes:** Postman (`docs/postman_collection.json`)
- **Versionamento e deploy:** Git, GitHub, Render (API) e Firebase Hosting (front)

## Estrutura do projeto

```
frontend/
├── css/            estilos (geral, menu lateral, login, dashboard)
├── js/
│   ├── config.js           URL da API (local x produção)
│   ├── firebase-config.js  configuração do Firebase (web)
│   ├── api.js              apiFetch/apiJson (envia o token), avisos, escape de HTML
│   ├── sidebar.js          sessão, perfil do usuário, permissões, menu e logout
│   └── <pagina>.js         lógica de cada tela
├── images/
├── pages/          telas HTML
└── index.html
backend/
├── config/         Firebase Admin e cliente do Supabase
├── controllers/    recebem a requisição e devolvem a resposta
├── services/       regras de negócio, acesso ao banco (Prisma) e ao Storage
├── routes/         rotas e permissões por perfil
├── middleware/     autenticação, perfis, validação e tratamento de erros
├── models/         cliente Prisma
├── prisma/         schema.prisma (tabelas)
├── utils/          funções auxiliares
├── .env.example    modelo das variáveis de ambiente
└── app.js
docs/               coleção do Postman
firebase.json       configuração do Firebase Hosting
render.yaml         configuração do deploy no Render
```

Arquitetura MVC em camadas: **rota → middleware (auth, perfil, validação) → controller → service → model (Prisma)**.

## Como executar localmente

Pré-requisitos: Node.js 18+, um projeto no Supabase (banco + bucket público) e um projeto no Firebase (Authentication com e-mail/senha ativado).

### 1. Back-end

```bash
cd backend
npm install               # também roda "prisma generate"
cp .env.example .env      # preencha com seus dados (veja a tabela abaixo)
npx prisma db push        # cria/atualiza as tabelas no Supabase
npm run dev               # http://localhost:3000  (teste: /health)
```

| Variável | Descrição |
|---|---|
| `DATABASE_URL` / `DIRECT_URL` | Conexões do Supabase PostgreSQL (pooler e direta) |
| `SUPABASE_URL`, `SUPABASE_KEY`, `SUPABASE_BUCKET` | Storage das fotos (use a chave `service_role` só no back-end) |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Conta de serviço do Firebase Admin |
| `ADMIN_EMAILS` | E-mails que entram como Administrador no primeiro login |
| `CORS_ORIGINS` | Origens permitidas (vazio em desenvolvimento) |

Quem entra pela primeira vez recebe o perfil **Técnico**, exceto os e-mails em `ADMIN_EMAILS` (ou o primeiro usuário do sistema, se a lista estiver vazia).

### 2. Front-end

1. Em `frontend/js/firebase-config.js`, confira a configuração do app web do Firebase.
2. Em `frontend/js/config.js`, ajuste `API_PRODUCAO` com a URL da API no Render.
3. Sirva a pasta `frontend` (por exemplo, extensão Live Server do VS Code) e abra `index.html`.

## Deploy

**API no Render:** use o `render.yaml` (New > Blueprint) ou crie um Web Service com *Root Directory* `backend`, *Build Command* `npm install`, *Start Command* `npm start` e as variáveis de ambiente acima (inclua `CORS_ORIGINS` com a URL do Hosting). A rota `/health` serve para checagem.

**Front no Firebase Hosting** (na raiz do repositório):

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

Depois do deploy, adicione o domínio do Hosting em *Firebase > Authentication > Configurações > Domínios autorizados* (normalmente já vem incluído).

## Testes da API (Postman)

Importe `docs/postman_collection.json`, preencha as variáveis `firebaseApiKey`, `email` e `password` da coleção e execute **Auth > Login (Firebase)**: o token é salvo automaticamente e usado nas demais requisições.

## Principais endpoints

Todas as rotas `/api/*` exigem `Authorization: Bearer <token do Firebase>`.

| Recurso | Rotas | Quem escreve |
|---|---|---|
| Usuário | `GET /api/me` | — |
| Dashboard | `GET /api/dashboard` | — |
| Equipamentos | `GET/POST /api/equipamentos`, `GET/PUT/DELETE /api/equipamentos/:id` | Administrador |
| Categorias | `GET/POST /api/categorias`, `PUT/DELETE /api/categorias/:id` | Administrador |
| Locais | `GET/POST /api/locais`, `PUT/DELETE /api/locais/:id` | Administrador |
| Técnicos | `GET/POST /api/tecnicos`, `PUT/DELETE /api/tecnicos/:id` | Administrador |
| Ordens | `GET/POST /api/ordens`, `PATCH /api/ordens/:id/status` | Admin abre; Admin e Técnico atualizam o status |
| Histórico | `GET /api/ordens/historico`, `GET /api/ordens/historico/:equipamentoId` | — |
