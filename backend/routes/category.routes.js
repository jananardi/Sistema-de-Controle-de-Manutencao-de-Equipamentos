const express = require('express');
const router = express.Router();

const categoriaController = require('../controllers/category.controller');
const { isAdmin } = require('../middleware/role.middleware');
const {
  validateCategoria,
  validateCategoriaUpdate,
  validateId,
} = require('../middleware/validators');

// Listar categorias (Admin e Técnico)
router.get('/', categoriaController.getAll);

// Cadastrar, editar e excluir (somente Admin)
router.post('/', isAdmin, validateCategoria, categoriaController.create);
router.put('/:id', isAdmin, validateCategoriaUpdate, categoriaController.update);
router.delete('/:id', isAdmin, validateId, categoriaController.delete);

module.exports = router;