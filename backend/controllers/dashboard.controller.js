// ============================================================
// controllers/dashboard.controller.js - Indicadores do Dashboard
// ============================================================
const service = require('../services/dashboard.service');

// GET /api/dashboard
exports.getMetrics = async (req, res) => res.json(await service.getMetrics());
