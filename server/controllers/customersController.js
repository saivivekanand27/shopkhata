const Customer = require('../models/customer');
const Transaction = require('../models/transaction');
const accounting = require('../services/accounting');

function sendError(response, error) {
  const status = error.name === 'ValidationError' ? 400 : 400;
  return response.status(status).json({ error: error.message });
}

exports.createCustomer = async (request, response) => {
  try {
    const name = request.body.name ? request.body.name.trim() : '';
    if (!name) {
      return response.status(400).json({ error: 'Customer name is required' });
    }
    const openingCredit = request.body.openingCredit === undefined ? 0 : request.body.openingCredit;
    accounting.validateIntegerPaise(openingCredit, 'Opening credit', true);
    const openingCreditDate =
      request.body.openingCreditDate === undefined
        ? accounting.formatKolkataDate()
        : request.body.openingCreditDate;
    if (!accounting.isValidBusinessDate(openingCreditDate)) {
      return response.status(400).json({
        error: 'openingCreditDate must be a valid YYYY-MM-DD string'
      });
    }

    const customer = await Customer.create({
      name,
      phone: request.body.phone || '',
      openingCredit,
      openingCreditDate
    });
    return response.status(201).json(customer);
  } catch (error) {
    return sendError(response, error);
  }
};

exports.getCustomers = async (_request, response) => {
  try {
    const [customers, transactions] = await Promise.all([
      Customer.find().sort({ createdAt: 1 }),
      Transaction.find({
        type: { $in: ['SALE', 'REPAYMENT'] },
        customerId: { $ne: null }
      })
    ]);

    const result = customers.map((customer) => {
      const customerTransactions = transactions.filter(
        (transaction) => transaction.customerId.toString() === customer._id.toString()
      );
      return {
        ...customer.toObject(),
        outstanding: accounting.calculateCustomerOutstanding(customer, customerTransactions)
      };
    });
    return response.json(result);
  } catch (error) {
    return sendError(response, error);
  }
};

exports.getCustomer = async (request, response) => {
  try {
    const customer = await Customer.findById(request.params.id);
    if (!customer) {
      return response.status(404).json({ error: 'Customer not found' });
    }
    const history = await Transaction.find({ customerId: customer._id }).sort({
      businessDate: 1,
      createdAt: 1
    });
    const outstanding = accounting.calculateCustomerOutstanding(customer, history);
    return response.json({
      customer,
      outstanding,
      history
    });
  } catch (error) {
    return sendError(response, error);
  }
};
