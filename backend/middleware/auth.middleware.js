const admin = require('firebase-admin');

// Inicialize o firebase-admin aqui com suas credenciais do projeto

async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido ou inválido' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Erro na validação do token Firebase:', error);
    return res.status(403).json({ error: 'Acesso não autorizado' });
  }
}

module.exports = verifyToken;