const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const customersRouter = require('./routes/customers');
const transactionsRouter = require('./routes/transactions');
const summaryRouter = require('./routes/summary');
const closingRouter = require('./routes/closing');

const app = express();

const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('CORS origin is not allowed'));
      }
    }
  })
);
app.use(express.json());
app.get('/', (_request, response) => {
  const frontendUrl = process.env.FRONTEND_URL;
  if (!frontendUrl) {
    return response.status(500).json({ error: 'FRONTEND_URL is required' });
  }
  response.redirect(frontendUrl);
});
app.use('/api/customers', customersRouter);
app.use('/api/transactions', transactionsRouter);
app.use('/api/summary', summaryRouter);
app.use('/api/closing', closingRouter);

async function startServer() {
  await connectDB();
  const port = Number(process.env.PORT) || 3000;
  return app.listen(port, () => {
    console.log(`ShopKhata server listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Failed to start ShopKhata server:', error);
    process.exitCode = 1;
  });
}

module.exports = app;
module.exports.connectDB = connectDB;
module.exports.startServer = startServer;
