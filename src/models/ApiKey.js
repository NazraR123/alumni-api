const mongoose = require('mongoose');

const usageLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  endpoint: { type: String },
  ipAddress: { type: String }
});

const apiKeySchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  keyName: { type: String, default: 'My API Key' },
  token: { type: String, required: true, unique: true },
  isActive: { type: Boolean, default: true },
  permissions: {
    type: [String],
    default: ['read:alumni_of_day'],
    enum: ['read:alumni', 'read:analytics', 'read:alumni_of_day', 'read:donations']
  },
  clientType: {
    type: String,
    enum: ['analytics_dashboard', 'mobile_ar', 'general'],
    default: 'general'
  },
  usageLogs: [usageLogSchema]
}, { timestamps: true });

module.exports = mongoose.model('ApiKey', apiKeySchema);
