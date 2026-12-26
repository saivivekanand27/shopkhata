const express = require('express');
const controller = require('../controllers/customersController');

const router = express.Router();

router.post('/', controller.createCustomer);
router.get('/', controller.getCustomers);
router.get('/:id', controller.getCustomer);

module.exports = router;
