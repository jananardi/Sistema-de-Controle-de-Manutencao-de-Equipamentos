// ============================================================
// controllers/equipment.controller.js - Controller de Equipamentos
// req.file = foto enviada (multer) | req.body = demais campos do formulário
// ============================================================
const service = require('../services/equipment.service');

// GET /api/equipamentos?busca=texto -> lista ou pesquisa por nome/patrimônio
exports.getAll = async (req, res) => res.json(await service.list({ busca: req.query.busca }));

// GET /api/equipamentos/:id
exports.getById = async (req, res) => res.json(await service.findById(req.params.id));

// POST /api/equipamentos
exports.create = async (req, res) => res.status(201).json(await service.create(req.body, req.file));

// PUT /api/equipamentos/:id
exports.update = async (req, res) => res.json(await service.update(req.params.id, req.body, req.file));

// DELETE /api/equipamentos/:id
exports.delete = async (req, res) => {
  await service.remove(req.params.id);
  res.json({ message: 'Equipamento excluído com sucesso' });
};
