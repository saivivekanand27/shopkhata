const PAISE_PER_RUPEE = 100;

function formatKolkataDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isValidBusinessDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function normalizeBusinessDate(value) {
  const date = value === undefined || value === null || value === '' ? formatKolkataDate() : value;
  if (!isValidBusinessDate(date)) {
    throw new Error('Business date must be a valid YYYY-MM-DD string');
  }
  return date;
}

function validateIntegerPaise(value, label, allowZero = false) {
  if (!Number.isInteger(value) || (allowZero ? value < 0 : value <= 0)) {
    throw new Error(
      allowZero
        ? `${label} must be an integer number of paise greater than or equal to zero`
        : `${label} must be an integer number of paise greater than zero`
    );
  }
}

function validateTransactionInput(input) {
  const type = input.type;
  const paymentMethod = input.paymentMethod;

  if (!['SALE', 'REPAYMENT', 'EXPENSE'].includes(type)) {
    throw new Error('Transaction type must be SALE, REPAYMENT, or EXPENSE');
  }
  if (!['CASH', 'UPI', 'CREDIT'].includes(paymentMethod)) {
    throw new Error('Payment method must be CASH, UPI, or CREDIT');
  }
  validateIntegerPaise(input.amount, 'Amount');

  if (paymentMethod === 'CREDIT' && type !== 'SALE') {
    throw new Error('CREDIT is allowed only for SALE');
  }
  if ((type === 'SALE' && paymentMethod === 'CREDIT') || type === 'REPAYMENT') {
    if (!input.customerId) {
      throw new Error(
        type === 'REPAYMENT'
          ? 'customerId is required for repayments'
          : 'customerId is required for credit sales'
      );
    }
  }
  if (type === 'EXPENSE') {
    if (!input.note || !input.note.trim()) {
      throw new Error('EXPENSE needs a purpose stored in note');
    }
    if (input.customerId) {
      throw new Error('Expense transactions cannot have a customerId');
    }
  }

  return {
    type,
    amount: input.amount,
    paymentMethod,
    customerId: input.customerId || null,
    note: input.note ? input.note.trim() : '',
    businessDate: normalizeBusinessDate(input.businessDate)
  };
}

function calculateDaySummary(transactions, openingCash = 0) {
  let cashSales = 0;
  let upiSales = 0;
  let creditSales = 0;
  let cashRepayments = 0;
  let upiRepayments = 0;
  let cashExpenses = 0;
  let upiExpenses = 0;

  for (const transaction of transactions) {
    if (transaction.type === 'SALE') {
      if (transaction.paymentMethod === 'CASH') cashSales += transaction.amount;
      if (transaction.paymentMethod === 'UPI') upiSales += transaction.amount;
      if (transaction.paymentMethod === 'CREDIT') creditSales += transaction.amount;
    }
    if (transaction.type === 'REPAYMENT') {
      if (transaction.paymentMethod === 'CASH') cashRepayments += transaction.amount;
      if (transaction.paymentMethod === 'UPI') upiRepayments += transaction.amount;
    }
    if (transaction.type === 'EXPENSE') {
      if (transaction.paymentMethod === 'CASH') cashExpenses += transaction.amount;
      if (transaction.paymentMethod === 'UPI') upiExpenses += transaction.amount;
    }
  }

  const totalSales = cashSales + upiSales + creditSales;
  const cashReceived = cashSales + cashRepayments;
  const upiReceived = upiSales + upiRepayments;
  const totalExpenses = cashExpenses + upiExpenses;
  const expectedCash = openingCash + cashSales + cashRepayments - cashExpenses;

  return {
    totalSales,
    cashReceived,
    upiReceived,
    totalExpenses,
    expectedCash,
    cashSales,
    upiSales,
    creditSales,
    cashRepayments,
    upiRepayments,
    cashExpenses,
    upiExpenses
  };
}

function calculateClosing(openingCash, countedCash, transactions) {
  validateIntegerPaise(openingCash, 'Opening cash', true);
  validateIntegerPaise(countedCash, 'Counted cash', true);
  const { expectedCash } = calculateDaySummary(transactions, openingCash);
  return {
    expectedCash,
    difference: countedCash - expectedCash
  };
}

function calculateCustomerOutstanding(customer, transactions) {
  let balance = customer.openingCredit || 0;
  for (const transaction of transactions) {
    if (transaction.type === 'SALE' && transaction.paymentMethod === 'CREDIT') {
      balance += transaction.amount;
    }
    if (transaction.type === 'REPAYMENT') {
      balance -= transaction.amount;
    }
  }
  return balance;
}

function calculateTotalOutstanding(customers, transactions) {
  let total = 0;
  for (const customer of customers) {
    const customerTransactions = transactions.filter(
      (transaction) => transaction.customerId.toString() === customer._id.toString()
    );
    total += calculateCustomerOutstanding(customer, customerTransactions);
  }
  return total;
}

function validateCustomerBalance(customer, transactions, candidate) {
  const openingDate = customer.openingCreditDate || '0000-00-00';
  const events = [];

  if (customer.openingCredit > 0) {
    events.push({
      date: openingDate,
      order: 0,
      type: 'OPENING',
      amount: customer.openingCredit
    });
  }

  for (const transaction of transactions) {
    events.push({
      date: transaction.businessDate,
      order: new Date(transaction.createdAt).getTime(),
      type: transaction.type,
      paymentMethod: transaction.paymentMethod,
      amount: transaction.amount,
      id: transaction._id ? transaction._id.toString() : null
    });
  }

  if (candidate) {
    events.push({
      date: candidate.businessDate,
      order: new Date(candidate.createdAt).getTime(),
      type: candidate.type,
      paymentMethod: candidate.paymentMethod,
      amount: candidate.amount,
      id: candidate._id ? candidate._id.toString() : null
    });
  }

  events.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.type === 'OPENING' && b.type !== 'OPENING') return -1;
    if (b.type === 'OPENING' && a.type !== 'OPENING') return 1;
    return a.order - b.order;
  });

  let balance = 0;
  for (const event of events) {
    if (event.type === 'OPENING') {
      balance += event.amount;
    } else if (event.type === 'SALE' && event.paymentMethod === 'CREDIT') {
      balance += event.amount;
    } else if (event.type === 'REPAYMENT') {
      balance -= event.amount;
    }

    if (balance < 0) {
      throw new Error(
        `Customer balance cannot go negative on ${event.date}; repayment exceeds available credit`
      );
    }
  }
}

function rupeesToPaise(rupees) {
  return Math.round(Number(rupees) * PAISE_PER_RUPEE);
}

module.exports = {
  calculateClosing,
  calculateCustomerOutstanding,
  calculateDaySummary,
  calculateTotalOutstanding,
  formatKolkataDate,
  isValidBusinessDate,
  normalizeBusinessDate,
  rupeesToPaise,
  validateCustomerBalance,
  validateIntegerPaise,
  validateTransactionInput
};
