// ============================================================
// controllers/auth.controller.js - Dados do usuário autenticado
// O usuário já foi identificado pelo auth.middleware (req.user).
// O front-end usa esta rota para saber o PERFIL (ADMIN ou TECNICO).
// ============================================================

// GET /api/me -> devolve id, nome, e-mail e cargo do usuário logado
exports.me = (req, res) => {
  const { id, nome, email, cargo } = req.user;
  res.json({ id, nome, email, cargo });
};
