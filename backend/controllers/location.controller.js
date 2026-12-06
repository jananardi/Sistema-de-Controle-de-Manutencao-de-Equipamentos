// ============================================================
// controllers/location.controller.js - Controller de Locais
// ============================================================
const service = require('../services/location.service');

// GET /api/locais
exports.getAll = async (req, res) => res.json(await service.list());

// POST /api/locais
exports.create = async (req, res) => res.status(201).json(await service.create(req.body));

// PUT /api/locais/:id
exports.update = async (req, res) => res.json(await service.update(req.params.id, req.body));

// DELETE /api/locais/:id
exports.delete = async (req, res) => {
  await service.remove(req.params.id);
  res.json({ message: 'Local removido com sucesso' });
};
