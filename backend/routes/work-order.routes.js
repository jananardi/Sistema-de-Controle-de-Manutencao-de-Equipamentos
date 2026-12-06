const express = require('express');
const router = express.Router();

const ordemServicoController = require('../controllers/work-order.controller');
const { isAdmin, isAdminOrTecnico } = require('../middleware/role.middleware');
const {
  validateEquipamentoIdParam,
  validateOrdemServico,
  validateStatusOrdem,
} = require('../middleware/validators');

// Histórico de manutenções (Admin e Técnico)
router.get('/historico', ordemServicoController.getHistory);
router.get('/historico/:equipamentoId', validateEquipamentoIdParam, ordemServicoController.getHistoryByEquipment);

// Listar ordens (Admin e Técnico)
router.get('/', ordemServicoController.getAll);

// Abrir ordem (somente Admin)
router.post('/', isAdmin, validateOrdemServico, ordemServicoController.create);

// Alterar status: iniciar, concluir ou cancelar (Admin e Técnico)
router.patch('/:id/status', isAdminOrTecnico, validateStatusOrdem, ordemServicoController.updateStatus);

module.exports = router;