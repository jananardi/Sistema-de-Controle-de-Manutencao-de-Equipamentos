const getFirebaseAuth = require('../config/firebase');
const prisma = require('../models/prisma');

// Lista de e-mails do .env ADMIN_EMAILS que devem receber perfil ADMIN
function emailsAdmin() {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

// Encontra o usuário do banco que corresponde ao usuário do Firebase
async function resolverUsuario(decoded) {
  const email = (decoded.email || '').toLowerCase();

  // Já existe um usuário com este UID do Firebase?
  let usuario = await prisma.usuario.findUnique({ where: { firebaseId: decoded.uid } });
  if (usuario) return usuario;

  // Existe um usuário com o mesmo e-mail? Então só vincula o UID
  usuario = await prisma.usuario.findUnique({ where: { email } });
  if (usuario) {
    return prisma.usuario.update({ where: { id: usuario.id }, data: { firebaseId: decoded.uid } });
  }

  // Primeiro acesso: cria o usuário.
  //    Vira ADMIN se o e-mail estiver em ADMIN_EMAILS
  //    ou, se a lista estiver vazia, se for o primeiro usuário do sistema.
  const admins = emailsAdmin();
  const totalUsuarios = await prisma.usuario.count();
  const cargo = admins.includes(email) || (admins.length === 0 && totalUsuarios === 0) ? 'ADMIN' : 'TECNICO';

  usuario = await prisma.usuario.create({
    data: {
      firebaseId: decoded.uid,
      email,
      nome: decoded.name || email.split('@')[0],
      cargo,
    },
  });
  console.log(`Novo usuário criado: ${email} (${cargo})`);
  return usuario;
}

async function verifyToken(req, res, next) {
  // O front-end envia: Authorization: Bearer <token>
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  const token = authHeader.split(' ')[1];

  // Valida o token no Firebase (assinatura e validade)
  let decoded;
  try {
    decoded = await getFirebaseAuth().verifyIdToken(token);
  } catch (error) {
    // Credenciais do Firebase faltando no .env é erro de configuração do servidor, não do usuário
    if (error.message && error.message.includes('não configuradas')) {
      console.error(error.message);
      return res.status(500).json({ error: 'Autenticação não configurada no servidor' });
    }
    console.warn('Token Firebase inválido ou expirado:', error.code || error.message);
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }

  try {
    req.firebaseUser = decoded;              // dados brutos do Firebase
    req.user = await resolverUsuario(decoded); // usuário do nosso banco (com o cargo)
    next();
  } catch (error) {
    next(error); // erro de banco vai para o error.middleware
  }
}

module.exports = verifyToken;
