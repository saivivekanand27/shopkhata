const express = require('express');
const controller = require('../controllers/summaryController');

const router = express.Router();

router.get('/', controller.getSummary);

module.exports = router;
