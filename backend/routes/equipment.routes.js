const express = require('express');
const multer = require('multer');
const router = express.Router();
const equipmentController = require('../controllers/equipment.controller');

const upload = multer({ storage: multer.memoryStorage() });

router.get('/', equipmentController.getAll);
router.post('/', upload.single('foto'), equipmentController.create);
router.delete('/:id', equipmentController.delete);

module.exports = router;