const service = require('../services/work-order.service');

exports.getAll = async (req, res) => res.json(await service.list());

exports.create = async (req, res) => res.status(201).json(await service.create(req.body));

exports.updateStatus = async (req, res) => res.json(await service.updateStatus(req.params.id, req.body));

exports.getHistory = async (req, res) => res.json(await service.history());

exports.getHistoryByEquipment = async (req, res) =>
  res.json(await service.historyByEquipment(req.params.equipamentoId));
