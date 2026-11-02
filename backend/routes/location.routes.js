const express = require('express');
const router = express.Router();
const locationController = require('../controllers/location.controller');

router.get('/', locationController.getAll);
router.post('/', locationController.create);
router.delete('/:id', locationController.delete);

module.exports = router;