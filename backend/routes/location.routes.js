const express = require('express');
const router = express.Router();

const localController = require('../controllers/location.controller');
const { isAdmin } = require('../middleware/role.middleware');
const {
  validateLocal,
  validateLocalUpdate,
  validateId,
} = require('../middleware/validators');

// Listar locais (Admin e Técnico)
router.get('/', localController.getAll);

// Cadastrar, editar e excluir (somente Admin)
router.post('/', isAdmin, validateLocal, localController.create);
router.put('/:id', isAdmin, validateLocalUpdate, localController.update);
router.delete('/:id', isAdmin, validateId, localController.delete);

module.exports = router;