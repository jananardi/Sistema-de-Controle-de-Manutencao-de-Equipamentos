// ============================================================
// controllers/category.controller.js - Controller de Categorias
// O controller só recebe a requisição, chama o service e devolve a resposta.
// (Erros são repassados automaticamente ao error.middleware pelo Express 5)
// ============================================================
const service = require('../services/category.service');

// GET /api/categorias
exports.getAll = async (req, res) => res.json(await service.list());

// POST /api/categorias -> 201 Created
exports.create = async (req, res) => res.status(201).json(await service.create(req.body));

// PUT /api/categorias/:id
exports.update = async (req, res) => res.json(await service.update(req.params.id, req.body));

// DELETE /api/categorias/:id
exports.delete = async (req, res) => {
  await service.remove(req.params.id);
  res.json({ message: 'Categoria removida com sucesso' });
};
