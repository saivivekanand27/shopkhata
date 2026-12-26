const mongoose = require('mongoose');

const dailyClosingSchema = new mongoose.Schema({
  businessDate: {
    type: String,
    required: true,
    unique: true
  },
  openingCash: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'Opening cash must be an integer number of paise'
    }
  },
  countedCash: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'Counted cash must be an integer number of paise'
    }
  },
  expectedCash: {
    type: Number,
    required: true
  },
  difference: {
    type: Number,
    required: true
  },
  changedAfterClosing: {
    type: Boolean,
    default: false
  },
  closedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DailyClosing', dailyClosingSchema);
