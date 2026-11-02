const express = require('express');
const router = express.Router();
const workOrderController = require('../controllers/work-order.controller');

router.get('/', workOrderController.getAll);
router.post('/', workOrderController.create);
router.patch('/:id/status', workOrderController.updateStatus);
router.get('/historico/:equipamentoId', workOrderController.getHistoryByEquipment);

module.exports = router;