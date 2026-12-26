const express = require('express');
const controller = require('../controllers/transactionsController');

const router = express.Router();

router.post('/', controller.createTransaction);
router.get('/', controller.getTransactions);
router.patch('/:id', controller.updateTransaction);

module.exports = router;
