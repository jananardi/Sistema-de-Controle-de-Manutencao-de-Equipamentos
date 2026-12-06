// Gera um middleware que só deixa passar os cargos informados
function authorize(...cargosPermitidos) {
  return (req, res, next) => {
    if (!req.user || !cargosPermitidos.includes(req.user.cargo)) {
      console.warn(`Acesso negado: ${req.user ? req.user.email : 'anônimo'} em ${req.method} ${req.originalUrl}`);
      return res.status(403).json({ error: 'Você não tem permissão para realizar esta ação' });
    }
    next();
  };
}

module.exports = {
  authorize,
  isAdmin: authorize('ADMIN'),                       // somente administrador
  isAdminOrTecnico: authorize('ADMIN', 'TECNICO'),   // qualquer usuário logado
};
