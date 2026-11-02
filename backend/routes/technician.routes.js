const express = require('express');
const router = express.Router();
const technicianController = require('../controllers/technician.controller');

router.get('/', technicianController.getAll);
router.post('/', technicianController.create);
router.delete('/:id', technicianController.delete);

module.exports = router;