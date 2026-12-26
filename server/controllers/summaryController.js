const Customer = require('../models/customer');
const Transaction = require('../models/transaction');
const DailyClosing = require('../models/dailyClosing');
const accounting = require('../services/accounting');

function sendError(response, error) {
  return response.status(400).json({ error: error.message });
}

exports.getSummary = async (request, response) => {
  try {
    const businessDate = accounting.normalizeBusinessDate(request.query.date);
    const today = accounting.formatKolkataDate();
    const [closing, dayTransactions, todayTransactions, customers, allTransactions] =
      await Promise.all([
        DailyClosing.findOne({ businessDate }),
        Transaction.find({ businessDate }),
        Transaction.find({ businessDate: today }),
        Customer.find(),
        Transaction.find({ type: { $in: ['SALE', 'REPAYMENT'] }, customerId: { $ne: null } })
      ]);

    const openingCash = closing ? closing.openingCash : 0;
    const daySummary = accounting.calculateDaySummary(dayTransactions, openingCash);
    const todayCreditSales = todayTransactions
      .filter(
        (transaction) =>
          transaction.type === 'SALE' && transaction.paymentMethod === 'CREDIT'
      )
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const todayRepayments = todayTransactions
      .filter((transaction) => transaction.type === 'REPAYMENT')
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const totalOutstanding = accounting.calculateTotalOutstanding(customers, allTransactions);

    return response.json({
      businessDate,
      openingCash,
      ...daySummary,
      difference: closing ? closing.difference : null,
      todayCreditSales,
      todayRepayments,
      outstanding: totalOutstanding,
      totalOutstanding
    });
  } catch (error) {
    return sendError(response, error);
  }
};
