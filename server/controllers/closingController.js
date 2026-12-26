const Transaction = require('../models/transaction');
const DailyClosing = require('../models/dailyClosing');
const accounting = require('../services/accounting');

function sendError(response, error) {
  return response.status(400).json({ error: error.message });
}

exports.createClosing = async (request, response) => {
  try {
    const businessDate = accounting.normalizeBusinessDate(request.body.businessDate);
    accounting.validateIntegerPaise(request.body.openingCash, 'Opening cash', true);
    accounting.validateIntegerPaise(request.body.countedCash, 'Counted cash', true);
    const transactions = await Transaction.find({ businessDate });
    const calculation = accounting.calculateClosing(
      request.body.openingCash,
      request.body.countedCash,
      transactions
    );
    const closing = await DailyClosing.findOneAndUpdate(
      { businessDate },
      {
        openingCash: request.body.openingCash,
        countedCash: request.body.countedCash,
        expectedCash: calculation.expectedCash,
        difference: calculation.difference,
        changedAfterClosing: false,
        closedAt: new Date()
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return response.status(201).json(closing);
  } catch (error) {
    return sendError(response, error);
  }
};

exports.getClosing = async (request, response) => {
  try {
    const businessDate = accounting.normalizeBusinessDate(request.params.date);
    const closing = await DailyClosing.findOne({ businessDate });
    if (!closing) {
      return response.status(404).json({ error: 'Closing not found for this date' });
    }
    return response.json(closing);
  } catch (error) {
    return sendError(response, error);
  }
};
