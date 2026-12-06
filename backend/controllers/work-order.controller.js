// ============================================================
// controllers/work-order.controller.js - Ordens de Serviço e Histórico
// ============================================================
const service = require('../services/work-order.service');

// GET /api/ordens
exports.getAll = async (req, res) => res.json(await service.list());

// POST /api/ordens -> abre uma nova ordem
exports.create = async (req, res) => res.status(201).json(await service.create(req.body));

// PATCH /api/ordens/:id/status -> { status, observacao }
exports.updateStatus = async (req, res) => res.json(await service.updateStatus(req.params.id, req.body));

// GET /api/ordens/historico
exports.getHistory = async (req, res) => res.json(await service.history());

// GET /api/ordens/historico/:equipamentoId
exports.getHistoryByEquipment = async (req, res) =>
  res.json(await service.historyByEquipment(req.params.equipamentoId));
