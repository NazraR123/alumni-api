const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
  alumnus: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 1 },
  bidDate: { type: Date, required: true },
  status: { type: String, enum: ['active', 'cancelled', 'won', 'lost'], default: 'active' },
  isWinner: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Bid', bidSchema);