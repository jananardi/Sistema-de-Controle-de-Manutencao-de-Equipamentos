const express = require('express');
const multer = require('multer');
const router = express.Router();

const equipamentoController = require('../controllers/equipment.controller');
const { isAdmin } = require('../middleware/role.middleware');
const {
  validateId,
  validateEquipamento,
  validateEquipamentoUpdate,
} = require('../middleware/validators');
const httpError = require('../utils/httpError');

// Tamanho máximo da foto: 5 MB
const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;

// Multer guarda o arquivo na memória (buffer) para depois enviar ao Supabase Storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: TAMANHO_MAXIMO_FOTO },
  fileFilter: (req, arquivo, callback) => {
    // Aceita somente imagens
    if (!arquivo.mimetype.startsWith('image/')) {
      return callback(httpError(400, 'Envie apenas arquivos de imagem'));
    }
    callback(null, true);
  },
});

// Recebe um único arquivo do campo "foto" do formulário
const uploadFoto = upload.single('foto');

// Listar, pesquisar (?busca=) e ver detalhes (Admin e Técnico)
router.get('/', equipamentoController.getAll);
router.get('/:id', validateId, equipamentoController.getById);

// Cadastrar, editar e excluir (somente Admin)
router.post('/', isAdmin, uploadFoto, validateEquipamento, equipamentoController.create);
router.put('/:id', isAdmin, uploadFoto, validateEquipamentoUpdate, equipamentoController.update);
router.delete('/:id', isAdmin, validateId, equipamentoController.delete);

module.exports = router;