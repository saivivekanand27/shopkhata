const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['SALE', 'REPAYMENT', 'EXPENSE'],
      required: [true, 'Transaction type is required']
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [1, 'Amount must be greater than zero'],
      validate: {
        validator: Number.isInteger,
        message: 'Amount must be an integer number of paise'
      }
    },
    paymentMethod: {
      type: String,
      enum: ['CASH', 'UPI', 'CREDIT'],
      required: [true, 'Payment method is required']
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null
    },
    note: {
      type: String,
      trim: true,
      default: ''
    },
    businessDate: {
      type: String,
      required: [true, 'Business date is required']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
