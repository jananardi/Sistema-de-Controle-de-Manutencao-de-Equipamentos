const service = require('../services/dashboard.service');

exports.getMetrics = async (req, res) => res.json(await service.getMetrics());
