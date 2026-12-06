const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

// Monta as credenciais da conta de serviço a partir do .env
function lerCredenciais() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  }

  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // No .env a quebra de linha vem como "\n" (texto); aqui vira quebra de linha de verdade
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }

  throw new Error('Credenciais do Firebase Admin não configuradas. Veja o arquivo .env.example.');
}

// Devolve o serviço de autenticação (inicializa o app só na primeira vez)
function getFirebaseAuth() {
  if (!getApps().length) {
    initializeApp({ credential: cert(lerCredenciais()) });
    console.log('Firebase Admin inicializado');
  }
  return getAuth();
}

module.exports = getFirebaseAuth;
