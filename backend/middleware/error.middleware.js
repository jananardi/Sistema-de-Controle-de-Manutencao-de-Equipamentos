const mensagensUnicas = {
  patrimonio: 'Já existe um equipamento com este patrimônio',
  email: 'Já existe um registro com este e-mail',
};

function notFound(req, res) {
  res.status(404).json({ error: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  // P2002: valor duplicado em campo único (ex.: patrimônio repetido)
  if (err.code === 'P2002') {
    const campo = Array.isArray(err.meta && err.meta.target) ? err.meta.target[0] : '';
    console.warn('Registro duplicado:', err.meta);
    return res.status(409).json({ error: mensagensUnicas[campo] || 'Já existe um registro com estes dados' });
  }

  // P2003: tentativa de excluir algo que está sendo usado (ex.: categoria com equipamentos)
  if (err.code === 'P2003') {
    console.warn('Violação de chave estrangeira:', err.meta);
    return res.status(409).json({
      error: 'Não é possível concluir: o registro está vinculado a outros dados (equipamentos, ordens ou histórico)',
    });
  }

  // P2025: registro não encontrado para editar/excluir
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Registro não encontrado' });
  }

  // Erro do multer: arquivo maior que o limite
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'A imagem deve ter no máximo 5 MB' });
  }

  // JSON mal formatado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
  }

  // Erros "esperados" criados com httpError (400, 403, 404, 409...)
  if (err.status && err.status < 500) {
    console.warn(`${err.status} - ${err.message}`);
    return res.status(err.status).json({ error: err.message });
  }

  // Qualquer outro erro é inesperado: registra o detalhe no console e responde 500
  console.error(`Erro não tratado em ${req.method} ${req.originalUrl}:`, err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Erro interno do servidor' });
}

module.exports = { notFound, errorHandler };
