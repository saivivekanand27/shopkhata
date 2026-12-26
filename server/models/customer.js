const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  openingCredit: {
    type: Number,
    default: 0,
    min: [0, 'Opening credit cannot be negative'],
    validate: {
      validator: Number.isInteger,
      message: 'Opening credit must be an integer number of paise'
    }
  },
  openingCreditDate: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Customer', customerSchema);
