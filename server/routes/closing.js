const express = require('express');
const controller = require('../controllers/closingController');

const router = express.Router();

router.post('/', controller.createClosing);
router.get('/:date', controller.getClosing);

module.exports = router;
