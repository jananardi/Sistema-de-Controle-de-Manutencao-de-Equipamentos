const service = require('../services/technician.service');

exports.getAll = async (req, res) => res.json(await service.list());

exports.create = async (req, res) => res.status(201).json(await service.create(req.body));

exports.update = async (req, res) => res.json(await service.update(req.params.id, req.body));

exports.delete = async (req, res) => {
  await service.remove(req.params.id);
  res.json({ message: 'Técnico removido com sucesso' });
};
