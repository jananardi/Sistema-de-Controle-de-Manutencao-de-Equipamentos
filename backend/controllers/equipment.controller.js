const service = require('../services/equipment.service');

exports.getAll = async (req, res) => res.json(await service.list({ busca: req.query.busca }));

exports.getById = async (req, res) => res.json(await service.findById(req.params.id));

exports.create = async (req, res) => res.status(201).json(await service.create(req.body, req.file));

exports.update = async (req, res) => res.json(await service.update(req.params.id, req.body, req.file));

exports.delete = async (req, res) => {
  await service.remove(req.params.id);
  res.json({ message: 'Equipamento excluído com sucesso' });
};
