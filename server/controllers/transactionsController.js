const Customer = require('../models/customer');
const Transaction = require('../models/transaction');
const DailyClosing = require('../models/dailyClosing');
const accounting = require('../services/accounting');

function sendError(response, error) {
  return response.status(400).json({ error: error.message });
}

async function recalculateClosingForDates(dates) {
  for (const businessDate of new Set(dates)) {
    const closing = await DailyClosing.findOne({ businessDate });
    if (!closing) continue;
    const transactions = await Transaction.find({ businessDate });
    const calculation = accounting.calculateClosing(
      closing.openingCash,
      closing.countedCash,
      transactions
    );
    closing.expectedCash = calculation.expectedCash;
    closing.difference = calculation.difference;
    closing.changedAfterClosing = true;
    await closing.save();
  }
}

async function validateCustomerBalanceForCandidate(customerId, candidate, oldTransactionId) {
  const customer = await Customer.findById(customerId);
  if (!customer) {
    throw new Error('Customer not found');
  }
  const transactions = await Transaction.find({ customerId });
  const filtered = transactions.filter(
    (transaction) => transaction._id.toString() !== oldTransactionId
  );
  accounting.validateCustomerBalance(customer, filtered, candidate);
}

function pickTransactionFields(body) {
  const fields = {};
  for (const field of ['type', 'amount', 'paymentMethod', 'customerId', 'note', 'businessDate']) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      fields[field] = body[field];
    }
  }
  return fields;
}

exports.createTransaction = async (request, response) => {
  try {
    const input = accounting.validateTransactionInput(request.body);
    if (input.customerId) {
      const customer = await Customer.findById(input.customerId);
      if (!customer) {
        return response.status(400).json({ error: 'Customer not found' });
      }
      await validateCustomerBalanceForCandidate(input.customerId, {
        ...input,
        createdAt: new Date()
      });
    }

    const transaction = await Transaction.create(input);
    await recalculateClosingForDates([transaction.businessDate]);
    return response.status(201).json(transaction);
  } catch (error) {
    return sendError(response, error);
  }
};

exports.getTransactions = async (request, response) => {
  try {
    const businessDate = accounting.normalizeBusinessDate(request.query.date);
    const transactions = await Transaction.find({ businessDate }).sort({ createdAt: 1 });
    return response.json(transactions);
  } catch (error) {
    return sendError(response, error);
  }
};

exports.updateTransaction = async (request, response) => {
  try {
    const existing = await Transaction.findById(request.params.id);
    if (!existing) {
      return response.status(404).json({ error: 'Transaction not found' });
    }

    const oldBusinessDate = existing.businessDate;
    const merged = {
      type: existing.type,
      amount: existing.amount,
      paymentMethod: existing.paymentMethod,
      customerId: existing.customerId,
      note: existing.note,
      businessDate: existing.businessDate,
      ...pickTransactionFields(request.body)
    };
    const input = accounting.validateTransactionInput(merged);
    const oldCustomerId = existing.customerId ? existing.customerId.toString() : null;
    const newCustomerId = input.customerId ? input.customerId.toString() : null;

    if (oldCustomerId && oldCustomerId !== newCustomerId) {
      const oldCustomer = await Customer.findById(oldCustomerId);
      const oldTransactions = await Transaction.find({ customerId: oldCustomerId });
      const filteredOld = oldTransactions.filter(
        (transaction) => transaction._id.toString() !== existing._id.toString()
      );
      accounting.validateCustomerBalance(oldCustomer, filteredOld);
    }

    if (newCustomerId) {
      const customer = await Customer.findById(newCustomerId);
      if (!customer) {
        return response.status(400).json({ error: 'Customer not found' });
      }
      const transactions = await Transaction.find({ customerId: newCustomerId });
      const filtered = transactions.filter(
        (transaction) => transaction._id.toString() !== existing._id.toString()
      );
      accounting.validateCustomerBalance(customer, filtered, {
        ...input,
        _id: existing._id,
        createdAt: existing.createdAt
      });
    }

    existing.set(input);
    await existing.save();
    await recalculateClosingForDates([oldBusinessDate, existing.businessDate]);
    return response.json(existing);
  } catch (error) {
    return sendError(response, error);
  }
};
