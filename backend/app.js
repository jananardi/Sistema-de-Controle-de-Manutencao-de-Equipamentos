// app.js - Ponto de entrada da API (Express)

//   rota -> middleware (token, perfil, validação) -> controller -> service -> Prisma (banco)

// Carrega as variáveis do arquivo .env para process.env
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const verifyToken = require('./middleware/auth.middleware');
const { notFound, errorHandler } = require('./middleware/error.middleware');

const app = express();

// --- CORS: define quais sites (front-end) podem chamar esta API ---
// Em produção, CORS_ORIGINS recebe a URL do Firebase Hosting.
// Se estiver vazio (desenvolvimento), qualquer origem é aceita.
const origensPermitidas = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({ origin: origensPermitidas.length ? origensPermitidas : true }));

// Permite receber JSON no corpo das requisições (req.body)
app.use(express.json());

// --- Rota pública de verificação (usada pelo Render para saber se a API está no ar) ---
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// --- A partir daqui, toda rota /api exige um token válido do Firebase ---
app.use('/api', verifyToken);

// --- Rotas de cada módulo do sistema ---
app.use('/api/me', require('./routes/auth.routes'));            // dados do usuário logado
app.use('/api/dashboard', require('./routes/dashboard.routes')); // indicadores
app.use('/api/equipamentos', require('./routes/equipment.routes'));
app.use('/api/categorias', require('./routes/category.routes'));
app.use('/api/locais', require('./routes/location.routes'));
app.use('/api/tecnicos', require('./routes/technician.routes'));
app.use('/api/ordens', require('./routes/work-order.routes'));  // ordens de serviço + histórico

// --- Tratamento de erros (sempre por último) ---
app.use(notFound);     // rota inexistente -> 404
app.use(errorHandler); // qualquer erro lançado nas rotas cai aqui

const PORT = process.env.PORT || 3000;

// Só inicia o servidor quando o arquivo é executado diretamente (node app.js)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor backend rodando na porta ${PORT}`);
  });
}

module.exports = app;
