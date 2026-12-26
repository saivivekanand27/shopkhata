const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

jest.setTimeout(300000);

let mongoServer;
let app;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create({
    binary: { version: '8.0.14' },
    instance: { dbName: 'shopkhata_test' }
  });
  process.env.MONGO_URI = mongoServer.getUri('shopkhata_test');
  app = require('../server/server');
  await app.connectDB();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

async function createCustomer(overrides = {}) {
  const response = await request(app)
    .post('/api/customers')
    .send({
      name: 'Test Customer',
      openingCredit: 370000,
      openingCreditDate: '2026-12-25',
      ...overrides
    });
  expect(response.status).toBe(201);
  return response.body;
}

async function createTransaction(body) {
  const response = await request(app).post('/api/transactions').send(body);
  expect(response.status).toBe(201);
  return response.body;
}

describe('ShopKhata Division 1', () => {
  test('calculates the required paise summary and closing', async () => {
    const customer = await createCustomer();
    const date = '2026-12-25';
    const transactions = [
      { type: 'SALE', amount: 500000, paymentMethod: 'CASH', businessDate: date },
      { type: 'SALE', amount: 300000, paymentMethod: 'UPI', businessDate: date },
      {
        type: 'SALE',
        amount: 200000,
        paymentMethod: 'CREDIT',
        customerId: customer._id,
        businessDate: date
      },
      {
        type: 'REPAYMENT',
        amount: 100000,
        paymentMethod: 'CASH',
        customerId: customer._id,
        businessDate: date
      },
      {
        type: 'REPAYMENT',
        amount: 50000,
        paymentMethod: 'UPI',
        customerId: customer._id,
        businessDate: date
      },
      {
        type: 'EXPENSE',
        amount: 80000,
        paymentMethod: 'CASH',
        note: 'Hardware purchase',
        businessDate: date
      },
      {
        type: 'EXPENSE',
        amount: 30000,
        paymentMethod: 'UPI',
        note: 'Delivery',
        businessDate: date
      }
    ];

    for (const transaction of transactions) {
      await createTransaction(transaction);
    }

    const closingResponse = await request(app).post('/api/closing').send({
      businessDate: date,
      openingCash: 200000,
      countedCash: 700000
    });
    expect(closingResponse.status).toBe(201);
    expect(closingResponse.body.expectedCash).toBe(720000);
    expect(closingResponse.body.difference).toBe(-20000);

    const summaryResponse = await request(app).get(`/api/summary?date=${date}`);
    expect(summaryResponse.status).toBe(200);
    expect(summaryResponse.body).toMatchObject({
      totalSales: 1000000,
      cashReceived: 600000,
      upiReceived: 350000,
      totalExpenses: 110000,
      expectedCash: 720000,
      outstanding: 420000,
      difference: -20000
    });

    const customerResponse = await request(app).get(`/api/customers/${customer._id}`);
    expect(customerResponse.body.outstanding).toBe(420000);

    const changedTransaction = await createTransaction({
      type: 'SALE',
      amount: 10000,
      paymentMethod: 'CASH',
      businessDate: date
    });
    expect(changedTransaction._id).toBeTruthy();
    const closingAfterChange = await request(app).get(`/api/closing/${date}`);
    expect(closingAfterChange.body.expectedCash).toBe(730000);
    expect(closingAfterChange.body.changedAfterClosing).toBe(true);
  });

  test('rejects invalid amounts', async () => {
    const invalidResponses = await Promise.all([
      request(app).post('/api/transactions').send({
        type: 'SALE',
        amount: 0,
        paymentMethod: 'CASH',
        businessDate: '2026-12-25'
      }),
      request(app).post('/api/transactions').send({
        type: 'SALE',
        amount: 10.5,
        paymentMethod: 'CASH',
        businessDate: '2026-12-25'
      }),
      request(app).post('/api/transactions').send({
        type: 'SALE',
        amount: -1,
        paymentMethod: 'CASH',
        businessDate: '2026-12-25'
      })
    ]);
    for (const response of invalidResponses) {
      expect(response.status).toBe(400);
      expect(response.body.error).toMatch(/integer|greater than zero/i);
    }
  });

  test('rejects overpayment and edit that makes balance negative', async () => {
    const customer = await createCustomer({
      openingCredit: 100000,
      openingCreditDate: '2026-12-25'
    });

    const overpayment = await request(app).post('/api/transactions').send({
      type: 'REPAYMENT',
      amount: 120000,
      paymentMethod: 'CASH',
      customerId: customer._id,
      businessDate: '2026-12-25'
    });
    expect(overpayment.status).toBe(400);
    expect(overpayment.body.error).toMatch(/negative/i);

    const sale = await createTransaction({
      type: 'SALE',
      amount: 50000,
      paymentMethod: 'CREDIT',
      customerId: customer._id,
      businessDate: '2026-12-25'
    });
    const repayment = await createTransaction({
      type: 'REPAYMENT',
      amount: 100000,
      paymentMethod: 'CASH',
      customerId: customer._id,
      businessDate: '2026-12-25'
    });

    const invalidEdit = await request(app)
      .patch(`/api/transactions/${repayment._id}`)
      .send({ amount: 160000 });
    expect(invalidEdit.status).toBe(400);
    expect(invalidEdit.body.error).toMatch(/negative/i);
  });

  test('keeps previous-day credit owed while resetting new-day totals', async () => {
    const customer = await createCustomer({
      openingCredit: 370000,
      openingCreditDate: '2026-12-25'
    });

    await createTransaction({
      type: 'SALE',
      amount: 200000,
      paymentMethod: 'CREDIT',
      customerId: customer._id,
      businessDate: '2026-12-25'
    });
    await createTransaction({
      type: 'REPAYMENT',
      amount: 50000,
      paymentMethod: 'CASH',
      customerId: customer._id,
      businessDate: '2026-12-25'
    });

    await createTransaction({
      type: 'SALE',
      amount: 10000,
      paymentMethod: 'CASH',
      businessDate: '2026-12-26'
    });

    const previousDay = await request(app).get('/api/summary?date=2026-12-25');
    expect(previousDay.status).toBe(200);
    expect(previousDay.body).toMatchObject({
      totalSales: 200000,
      cashReceived: 50000,
      totalExpenses: 0,
      outstanding: 520000
    });

    const newDay = await request(app).get('/api/summary?date=2026-12-26');
    expect(newDay.status).toBe(200);
    expect(newDay.body).toMatchObject({
      totalSales: 10000,
      cashReceived: 10000,
      upiReceived: 0,
      totalExpenses: 0,
      expectedCash: 10000,
      outstanding: 520000
    });

    const customerResponse = await request(app).get(`/api/customers/${customer._id}`);
    expect(customerResponse.body.outstanding).toBe(520000);
  });

  test('editing updates totals, balances and closing warning', async () => {
    const customer = await createCustomer({
      openingCredit: 100000,
      openingCreditDate: '2026-12-25'
    });
    const date = '2026-12-25';

    const cashSale = await createTransaction({
      type: 'SALE',
      amount: 50000,
      paymentMethod: 'CASH',
      businessDate: date
    });
    const creditSale = await createTransaction({
      type: 'SALE',
      amount: 30000,
      paymentMethod: 'CREDIT',
      customerId: customer._id,
      businessDate: date
    });

    const closing = await request(app).post('/api/closing').send({
      businessDate: date,
      openingCash: 100000,
      countedCash: 150000
    });
    expect(closing.status).toBe(201);
    expect(closing.body.expectedCash).toBe(150000);

    const cashEdit = await request(app)
      .patch(`/api/transactions/${cashSale._id}`)
      .send({ amount: 60000 });
    expect(cashEdit.status).toBe(200);

    const summaryAfterCashEdit = await request(app).get(`/api/summary?date=${date}`);
    expect(summaryAfterCashEdit.body).toMatchObject({
      totalSales: 90000,
      expectedCash: 160000,
      outstanding: 130000
    });

    const closingAfterCashEdit = await request(app).get(`/api/closing/${date}`);
    expect(closingAfterCashEdit.body).toMatchObject({
      expectedCash: 160000,
      changedAfterClosing: true
    });

    const creditEdit = await request(app)
      .patch(`/api/transactions/${creditSale._id}`)
      .send({ amount: 40000 });
    expect(creditEdit.status).toBe(200);

    const summaryAfterCreditEdit = await request(app).get(`/api/summary?date=${date}`);
    expect(summaryAfterCreditEdit.body).toMatchObject({
      totalSales: 100000,
      expectedCash: 160000,
      outstanding: 140000
    });

    const customerResponse = await request(app).get(`/api/customers/${customer._id}`);
    expect(customerResponse.body.outstanding).toBe(140000);
  });

  test('saved data remains available after a database reconnect', async () => {
    const customer = await createCustomer({
      openingCredit: 25000,
      openingCreditDate: '2026-12-25'
    });
    await createTransaction({
      type: 'SALE',
      amount: 15000,
      paymentMethod: 'CREDIT',
      customerId: customer._id,
      businessDate: '2026-12-25'
    });

    await mongoose.disconnect();
    await app.connectDB();

    const customerResponse = await request(app).get(`/api/customers/${customer._id}`);
    expect(customerResponse.status).toBe(200);
    expect(customerResponse.body.outstanding).toBe(40000);
  });
});
