// ============================================================
// controllers/technician.controller.js - Controller de Técnicos
// ============================================================
const service = require('../services/technician.service');

// GET /api/tecnicos
exports.getAll = async (req, res) => res.json(await service.list());

// POST /api/tecnicos
exports.create = async (req, res) => res.status(201).json(await service.create(req.body));

// PUT /api/tecnicos/:id
exports.update = async (req, res) => res.json(await service.update(req.params.id, req.body));

// DELETE /api/tecnicos/:id
exports.delete = async (req, res) => {
  await service.remove(req.params.id);
  res.json({ message: 'Técnico removido com sucesso' });
};
