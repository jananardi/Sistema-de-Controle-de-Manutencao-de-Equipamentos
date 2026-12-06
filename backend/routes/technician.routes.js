const express = require('express');
const router = express.Router();

const tecnicoController = require('../controllers/technician.controller');
const { isAdmin } = require('../middleware/role.middleware');
const {
  validateTecnico,
  validateTecnicoUpdate,
  validateId,
} = require('../middleware/validators');

// Listar técnicos (Admin e Técnico)
router.get('/', tecnicoController.getAll);

// Cadastrar, editar e excluir (somente Admin)
router.post('/', isAdmin, validateTecnico, tecnicoController.create);
router.put('/:id', isAdmin, validateTecnicoUpdate, tecnicoController.update);
router.delete('/:id', isAdmin, validateId, tecnicoController.delete);

module.exports = router;